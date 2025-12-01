import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();

const MAX_DOC_BYTES = 900_000; // keep payload docs under ~1MB

type Choice = { t: string; c?: 1 };
type Item = {
  id: string;
  t: string;      // text
  a?: string;     // audioUrl
  e?: string;     // explanation
  d?: string;     // difficulty
  choices: Choice[];
};

// --- Callable: setAdminRole (manual override if needed) ---
export const setAdminRole = functions.https.onCall(async (data, context) => {
  const caller = context.auth;
  if (!caller) throw new functions.https.HttpsError("unauthenticated", "Sign in first");

  // restrict who can call this function
  const callerEmail = (caller.token.email as string) || "";
  const OWNER_EMAIL = "gourav.swagat2009@gmail.com";

  if (callerEmail !== OWNER_EMAIL) {
    throw new functions.https.HttpsError("permission-denied", "Only owner can assign roles");
  }

  const { uid } = data as { uid: string };
  await admin.auth().setCustomUserClaims(uid, { role: "admin" });
  return { ok: true, message: `User ${uid} is now an admin` };
});


// --- Helper: load normalized quiz tree ---
async function loadQuizTree(quizId: string) {
  const quizRef = db.collection("quizzes").doc(quizId);
  const quizSnap = await quizRef.get();
  if (!quizSnap.exists) throw new Error("Quiz not found");

  const qSnaps = await quizRef.collection("questions").orderBy("orderIndex").get();
  const items: Item[] = [];
  for (const q of qSnaps.docs) {
    const qd = q.data() as any;
    const cSnaps = await q.ref.collection("choices").get();
    const choices: Choice[] = cSnaps.docs.map((c) => {
      const cd = c.data() as any;
      return { t: cd.text, c: cd.isCorrect ? 1 : undefined };
    });
    items.push({
      id: q.id,
      t: qd.text,
      a: qd.audioUrl || undefined,
      e: qd.explanation || undefined,
      d: qd.difficulty || undefined,
      choices,
    });
  }
  return { quiz: quizSnap.data() as any, items };
}

function sizeBytes(obj: unknown) {
  return Buffer.from(JSON.stringify(obj), "utf8").byteLength;
}


// --- Callable: buildQuizPayload (denormalize for fast reads) ---
export const buildQuizPayload = functions.https.onCall(async (data, context) => {
  if (!(context.auth?.token?.role === "admin")) {
    throw new functions.https.HttpsError("permission-denied", "Admins only");
  }
  const { quizId } = data as { quizId: string };
  const { quiz, items } = await loadQuizTree(quizId);

  const base = {
    title: quiz?.title || "",
    version: (quiz?.version || 0) + 1,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  };

  // Try single doc
  const single = { ...base, quizId, items };
  if (sizeBytes(single) <= MAX_DOC_BYTES) {
    await db.collection("quizPayloads").doc(quizId).set(single, { merge: true });
    // Clean old parts if any
    const partsRef = db.collection("quizPayloads").doc(quizId).collection("parts");
    const parts = await partsRef.listDocuments();
    await Promise.all(parts.map((p) => p.delete()));
    return { ok: true, chunked: false, parts: 1 };
  }

  // Chunk into multiple docs
  const parts: Item[][] = [];
  let current: Item[] = [];
  for (const it of items) {
    const test = { ...base, quizId, items: [...current, it] };
    if (sizeBytes(test) > MAX_DOC_BYTES) {
      parts.push(current);
      current = [it];
    } else {
      current.push(it);
    }
  }
  if (current.length) parts.push(current);

  const parentRef = db.collection("quizPayloads").doc(quizId);
  await parentRef.set({ ...base, quizId, parts: parts.length }, { merge: true });

  const partsRef = parentRef.collection("parts");
  const existing = await partsRef.listDocuments();
  await Promise.all(existing.map((d) => d.delete()));
  await Promise.all(
    parts.map((chunk, idx) => partsRef.doc(String(idx)).set({ items: chunk }))
  );

  return { ok: true, chunked: true, parts: parts.length };
});


// --- Triggers: auto rebuild payload when published quiz or children change ---
export const onQuizWrite = functions.firestore
  .document("quizzes/{quizId}")
  .onWrite(async (change, ctx) => {
    const quizId = ctx.params.quizId;
    const snap = await db.collection("quizzes").doc(quizId).get();
    if (!snap.exists) return;
    const data = snap.data()!;
    if (data.isPublished) {
      // Impersonate admin for internal call
      await buildQuizPayload(
        { data: { quizId } } as any,
        { auth: { token: { role: "admin" } } } as any
      );
    }
  });

export const onQuestionOrChoiceWrite = functions.firestore
  .document("quizzes/{quizId}/questions/{questionId}/{sub=**}")
  .onWrite(async (change, ctx) => {
    const quizId = ctx.params.quizId;
    const qs = await db.collection("quizzes").doc(quizId).get();
    if (qs.exists && qs.data()!.isPublished) {
      await buildQuizPayload(
        { data: { quizId } } as any,
        { auth: { token: { role: "admin" } } } as any
      );
    }
  });


// --- Automatically ensure a fixed email always becomes admin ---
export const enforceAdminAccount = functions.auth.user().onCreate(async (user) => {
  const ADMIN_EMAIL = "gourav.swagat2009@gmail.com"; // 👈 replace with YOUR fixed admin email

  if (user.email === ADMIN_EMAIL) {
    await admin.auth().setCustomUserClaims(user.uid, { role: "admin" });
    console.log(`✅ ${ADMIN_EMAIL} is permanently granted admin privileges.`);
  } else {
    console.log(`ℹ️ ${user.email} created without admin privileges.`);
  }
});
