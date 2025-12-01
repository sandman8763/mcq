import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ManageQuestions from "./pages/ManageQuestions";
import ManageUsers from "./pages/ManageUsers";
import ProtectedRoute from "./ProtectedRoute";
import Navbar from "./components/Navbar";
import AdminShell from "./layouts/AdminShell";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />

      {/* Global container keeps space for fixed navbar */}
      <div className="min-h-screen bg-gray-50">
        <Routes>
          {/* Login shows navbar too (as you requested) */}
          <Route path="/" element={<Login />} />

          {/* Admin pages: sidebar + content */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AdminShell>
                  <Dashboard />
                </AdminShell>
              </ProtectedRoute>
            }
          />

          <Route
            path="/quiz/:quizId"
            element={
              <ProtectedRoute>
                <AdminShell>
                  <ManageQuestions />
                </AdminShell>
              </ProtectedRoute>
            }
          />

          <Route
            path="/users"
            element={
              <ProtectedRoute>
                <AdminShell>
                  <ManageUsers />
                </AdminShell>
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
