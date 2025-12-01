import { useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/mcqverse-logo.svg";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const isLoginPage = location.pathname === "/";

  return (
    <nav className="fixed top-0 left-0 w-full z-50 flex items-center justify-between bg-indigo-600 text-white px-6 py-3 shadow-md">
      {/* Left: Logo + Brand */}
      <div
        className="flex items-center gap-2 cursor-pointer"
        onClick={() => navigate("/dashboard")}
      >
        <img src={logo} alt="MCQverse Logo" className="w-8 h-8" />
        <h1 className="text-xl font-semibold tracking-wide">MCQverse Admin</h1>
      </div>

      {/* Right: Logout button (only show when not on login page) */}
      {!isLoginPage && (
        <button
          onClick={() => {
            localStorage.clear();
            navigate("/");
          }}
          className="bg-cyan-400 hover:bg-cyan-300 text-black px-3 py-1 rounded-md text-sm transition"
        >
          Logout
        </button>
      )}
    </nav>
  );
}
