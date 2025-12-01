import { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // live updates
    const ref = collection(db, "quizzes");
    const unsub = onSnapshot(ref, (snap) => {
      setQuizzes(
        snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }))
      );
    });
    return () => unsub();
  }, []);

  const addQuiz = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await addDoc(collection(db, "quizzes"), {
        title: title.trim(),
        description: desc.trim(),
        isPublished: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitle("");
      setDesc("");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (q) => {
    await updateDoc(doc(db, "quizzes", q.id), {
      isPublished: !q.isPublished,
      updatedAt: serverTimestamp(),
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pb-20">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-brand-text">Quizzes</h2>
        <p className="text-sm text-gray-500">
          Create, publish, and manage your quizzes.
        </p>
      </div>

      {/* Create Quiz Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-8">
        <h3 className="text-lg font-semibold text-brand-text mb-4">
          Create new quiz
        </h3>
        <div className="grid md:grid-cols-3 gap-3">
          <input
            className="w-full border border-gray-300/70 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-indigo"
            placeholder="Quiz title (e.g. General Knowledge)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            className="w-full border border-gray-300/70 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-indigo"
            placeholder="Short description (optional)"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
          <button
            onClick={addQuiz}
            disabled={saving || !title.trim()}
            className="inline-flex items-center justify-center bg-brand-indigo text-white font-medium rounded-lg px-4 py-2 hover:bg-indigo-700 transition disabled:opacity-60"
          >
            {saving ? "Saving..." : "Add Quiz"}
          </button>
        </div>
      </div>

      {/* Grid of Quizzes */}
      {quizzes.length === 0 ? (
        <div className="text-center text-gray-500 py-16 bg-white rounded-xl border border-dashed">
          No quizzes yet. Create your first quiz above.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.map((q) => (
            <div
              key={q.id}
              className="group bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition p-5 flex flex-col"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-lg font-semibold text-brand-text">
                    {q.title || "Untitled"}
                  </h4>
                  {q.description ? (
                    <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                      {q.description}
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-gray-400 italic">
                      No description
                    </p>
                  )}
                </div>

                <span
                  className={`shrink-0 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    q.isPublished
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                  }`}
                >
                  {q.isPublished ? "Published" : "Draft"}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <button
                  onClick={() => navigate(`/quiz/${q.id}`)}
                  className="flex-1 bg-gray-100 text-gray-800 hover:bg-gray-200 rounded-lg px-3 py-2 text-sm font-medium transition"
                >
                  Manage Questions
                </button>
                <button
                  onClick={() => togglePublish(q)}
                  className={`px-3 py-2 text-sm font-medium rounded-lg transition ${
                    q.isPublished
                      ? "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                      : "bg-emerald-600 text-white hover:bg-emerald-700"
                  }`}
                  title={q.isPublished ? "Unpublish" : "Publish"}
                >
                  {q.isPublished ? "Unpublish" : "Publish"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
