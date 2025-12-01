import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import * as path from "path";

initializeApp({
  credential: cert(path.join(__dirname, "../serviceAccountKey.json")),
});

const db = getFirestore();

async function seed() {
  const quizRef = db.collection("quizzes").doc();
  await quizRef.set({
    title: "General Knowledge #1",
    description: "A short MCQ quiz.",
    isPublished: true,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  const q1 = quizRef.collection("questions").doc();
  await q1.set({ text: "What is the capital of France?", orderIndex: 1 });
  await q1.collection("choices").doc().set({ text: "Paris", isCorrect: true });
  await q1.collection("choices").doc().set({ text: "Lyon", isCorrect: false });
  await q1.collection("choices").doc().set({ text: "Marseille", isCorrect: false });

  const q2 = quizRef.collection("questions").doc();
  await q2.set({ text: "2 + 2 = ?", orderIndex: 2 });
  await q2.collection("choices").doc().set({ text: "3", isCorrect: false });
  await q2.collection("choices").doc().set({ text: "4", isCorrect: true });
  await q2.collection("choices").doc().set({ text: "5", isCorrect: false });

  console.log("Seed complete! Quiz ID:", quizRef.id);
}

seed().catch(console.error);
