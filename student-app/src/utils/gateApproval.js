import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";

// Ensures user profile exists; returns { ok: boolean, status?: string }
export async function gateApproval(user) {
  if (!user) return { ok: false };

  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, {
      email: user.email || null,
      phone: user.phoneNumber || null,
      name: user.displayName || "",
      status: "pending",  // admin must approve
      role: "student",
      createdAt: serverTimestamp(),
    });
    return { ok: false, status: "pending" };
  }
  const status = snap.data().status || "pending";
  return { ok: status === "approved", status };
}
