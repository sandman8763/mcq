import { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

const Badge = ({ status }) => {
  const map = {
    approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    blocked: "bg-red-50 text-red-700 border-red-200",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-1 rounded-full text-xs border capitalize ${
        map[status] || "bg-gray-50 text-gray-600 border-gray-200"
      }`}
    >
      {status}
    </span>
  );
};

export default function ManageUsers() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const approveUser = async (id) => {
    await updateDoc(doc(db, "users", id), { status: "approved" });
  };

  const blockUser = async (id) => {
    await updateDoc(doc(db, "users", id), { status: "blocked" });
  };

  const removeUser = async (id) => {
    if (
      !window.confirm(
        "Remove this user profile? This will delete it from Firestore (Auth deletion is separate)."
      )
    )
      return;
    await deleteDoc(doc(db, "users", id));
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-indigo-700">Manage Users</h2>
        <p className="text-sm text-gray-500">
          Approve, block, or remove registered students.
        </p>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b bg-indigo-50 flex justify-between">
          <span className="text-sm text-gray-700 font-medium">
            Total Users: {users.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-700">
              <tr>
                <th className="text-left px-4 py-3 w-[20%]">Name</th>
                <th className="text-left px-4 py-3">Class</th>
                <th className="text-left px-4 py-3">Email</th>
                <th className="text-left px-4 py-3">Mobile</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t">
                  <td className="px-4 py-3">{u.name || "—"}</td>
                  <td className="px-4 py-3">{u.class || "—"}</td>
                  <td className="px-4 py-3">{u.email || "—"}</td>
                  <td className="px-4 py-3">{u.mobile || "—"}</td>
                  <td className="px-4 py-3">
                    <Badge status={u.status || "pending"} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      {(u.status === "pending" || !u.status) && (
                        <button
                          onClick={() => approveUser(u.id)}
                          className="px-3 py-1.5 rounded-md bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                          Approve
                        </button>
                      )}
                      {u.status !== "blocked" && (
                        <button
                          onClick={() => blockUser(u.id)}
                          className="px-3 py-1.5 rounded-md bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                        >
                          Block
                        </button>
                      )}
                      <button
                        onClick={() => removeUser(u.id)}
                        className="px-3 py-1.5 rounded-md bg-gray-100 hover:bg-gray-200"
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    No users yet. Students wills appear here after signup.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-3">
        Note: Removing a user deletes only the Firestore profile.  
        To fully delete from Firebase Authentication, use Firebase Console or a Cloud Function.
      </p>
    </div>
  );
}
