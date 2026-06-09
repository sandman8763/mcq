import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { db, storage } from "../firebase";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
  getDocs,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function ManageQuestions() {
  const { quizId } = useParams();

  // state
  const [questions, setQuestions] = useState([]);
  const [questionText, setQuestionText] = useState("");
  const [choices, setChoices] = useState(["", "", "", ""]);
  const [correctIndex, setCorrectIndex] = useState(null);
  const [audioFile, setAudioFile] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  // 🔄 Realtime questions listener
  useEffect(() => {
    const qRef = query(
      collection(db, "quizzes", quizId, "questions"),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(qRef, (snap) => {
      setQuestions(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [quizId]);

  // 🔁 Reset form after add/update
  const resetForm = () => {
    setEditingId(null);
    setQuestionText("");
    setChoices(["", "", "", ""]);
    setCorrectIndex(null);
    setAudioFile(null);
    setImageFile(null);
    setNotice("");
  };

  // 💾 Add / Update Question
  const handleSave = async () => {
    if (!questionText.trim() || correctIndex === null) {
      setNotice("Please enter question text and select a correct answer.");
      return;
    }

    setBusy(true);
    setNotice("");

    try {
      // Upload audio if provided
      let audioUrl = "";
      if (audioFile) {
        const fileRef = ref(
          storage,
          `audio/${quizId}/${Date.now()}_${audioFile.name}`
        );
        await uploadBytes(fileRef, audioFile);
        audioUrl = await getDownloadURL(fileRef);
      }

      // Upload image if provided
      let imageUrl = "";
      if (imageFile) {
        if (imageFile.size > 2 * 1024 * 1024) {
          setNotice("❌ Image too large! Please upload under 2 MB.");
          setBusy(false);
          return;
        }
        const imgRef = ref(
          storage,
          `images/${quizId}/${Date.now()}_${imageFile.name}`
        );
        await uploadBytes(imgRef, imageFile);
        imageUrl = await getDownloadURL(imgRef);
      }

      if (editingId) {
        // Update existing question
        await updateDoc(doc(db, "quizzes", quizId, "questions", editingId), {
          text: questionText.trim(),
          audioUrl: audioUrl || null,
          imageUrl: imageUrl || null,
          updatedAt: serverTimestamp(),
        });

        // Replace choices
        const choicesRef = collection(
          db,
          "quizzes",
          quizId,
          "questions",
          editingId,
          "choices"
        );
        const existing = await getDocs(choicesRef);
        await Promise.all(existing.docs.map((d) => deleteDoc(d.ref)));

        const writes = choices.map(async (c, idx) => {
          if (c.trim()) {
            await addDoc(choicesRef, {
              text: c.trim(),
              isCorrect: idx === correctIndex,
            });
          }
        });
        await Promise.all(writes);

        setNotice("✅ Question updated successfully.");
      } else {
        // Add new question
        const qRef = await addDoc(
          collection(db, "quizzes", quizId, "questions"),
          {
            text: questionText.trim(),
            audioUrl,
            imageUrl,
            createdAt: serverTimestamp(),
          }
        );

        const choicesRef = collection(
          db,
          "quizzes",
          quizId,
          "questions",
          qRef.id,
          "choices"
        );
        const writes = choices.map(async (c, idx) => {
          if (c.trim()) {
            await addDoc(choicesRef, {
              text: c.trim(),
              isCorrect: idx === correctIndex,
            });
          }
        });
        await Promise.all(writes);

        setNotice("✅ Question added successfully.");
      }

      resetForm();
    } catch (e) {
      console.error(e);
      setNotice("❌ Something went wrong. Please try again.");
    } finally {
      setBusy(false);
      setTimeout(() => setNotice(""), 2500);
    }
  };

  // ✏️ Edit mode
  const startEdit = async (q) => {
    setEditingId(q.id);
    setQuestionText(q.text || "");
    setAudioFile(null);
    setImageFile(null);
    setChoices(["", "", "", ""]);
    setCorrectIndex(null);
    setNotice("");

    const snap = await getDocs(
      collection(db, "quizzes", quizId, "questions", q.id, "choices")
    );
    const loaded = snap.docs.map((d) => d.data());
    const texts = loaded.map((c) => c.text);
    const correctIdx = loaded.findIndex((c) => c.isCorrect);

    setChoices([texts[0] || "", texts[1] || "", texts[2] || "", texts[3] || ""]);
    setCorrectIndex(correctIdx >= 0 ? correctIdx : null);
  };

  // 🗑️ Delete question
  const removeQuestion = async (id) => {
    if (!window.confirm("Delete this question?")) return;
    await deleteDoc(doc(db, "quizzes", quizId, "questions", id));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pb-24">
      {/* Page Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-indigo-700">Manage Questions</h2>
        <p className="text-sm text-gray-500">
          Add text, images, audio, and choices for each question.
        </p>
      </div>

      {/* Layout */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left Panel - Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <h3 className="text-lg font-semibold text-indigo-700 mb-3">
            {editingId ? "Edit Question" : "Add New Question"}
          </h3>

          {/* Question Text */}
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Question Text
          </label>
          <textarea
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            rows={3}
            placeholder="Type your question here..."
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
          />

          {/* Choices */}
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-700 mb-2">
              Choices (select one correct)
            </p>
            <div className="space-y-2">
              {choices.map((choice, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder={`Option ${i + 1}`}
                    value={choice}
                    onChange={(e) => {
                      const next = [...choices];
                      next[i] = e.target.value;
                      setChoices(next);
                    }}
                  />
                  <label className="inline-flex items-center gap-1 text-sm">
                    <input
                      type="radio"
                      name="correct"
                      checked={correctIndex === i}
                      onChange={() => setCorrectIndex(i)}
                      className="accent-indigo-600"
                    />
                    Correct
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Audio Upload */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Audio (optional)
            </label>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            />
            <p className="text-xs text-gray-400 mt-1">
              MP3/WAV recommended, small files load faster.
            </p>
          </div>

          {/* Image Upload */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Image (optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            />
            {imageFile && (
              <img
                src={URL.createObjectURL(imageFile)}
                alt="Preview"
                className="mt-3 w-32 h-32 object-cover rounded-md border border-gray-300"
              />
            )}
          </div>

          {/* Notice */}
          {notice && (
            <div className="mt-4 text-sm rounded-md px-3 py-2 bg-cyan-50 text-cyan-800 border border-cyan-200">
              {notice}
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-5 flex items-center gap-2">
            <button
              onClick={handleSave}
              disabled={busy}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-semibold transition disabled:opacity-60"
            >
              {editingId
                ? busy
                  ? "Updating..."
                  : "Update Question"
                : busy
                ? "Adding..."
                : "Add Question"}
            </button>
            {editingId && (
              <button
                onClick={resetForm}
                className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* Right Panel - Questions List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-indigo-700">
              Existing Questions
            </h3>
            <span className="text-xs text-gray-400">
              {questions.length} {questions.length === 1 ? "item" : "items"}
            </span>
          </div>

          {questions.length === 0 ? (
            <div className="text-center text-gray-500 py-16 border border-dashed rounded-lg mt-4">
              No questions yet. Add your first one on the left.
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {questions.map((q) => (
                <li
                  key={q.id}
                  className="border border-gray-100 rounded-lg p-4 hover:bg-gray-50 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <p className="font-medium text-indigo-700">{q.text}</p>

                      {q.imageUrl && (
                        <img
                          src={q.imageUrl}
                          alt="Question"
                          className="mt-2 w-full rounded-md border border-gray-200"
                        />
                      )}

                      {q.audioUrl && (
                        <audio
                          controls
                          src={q.audioUrl}
                          className="mt-2 w-full"
                        ></audio>
                      )}
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <button
                        onClick={() => startEdit(q)}
                        className="px-3 py-1.5 rounded-md text-sm bg-gray-100 hover:bg-gray-200"
                      >
                        Edits
                      </button>
                      <button
                        onClick={() => removeQuestion(q.id)}
                        className="px-3 py-1.5 rounded-md text-sm bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                      >
                        Deletee
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
