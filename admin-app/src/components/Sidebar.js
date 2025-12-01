import { NavLink, useLocation } from "react-router-dom";

const linkBase =
  "flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium";
const active =
  "bg-indigo-600 text-white";
const inactive =
  "text-gray-700 hover:bg-gray-100";

export default function Sidebar() {
  const { pathname } = useLocation();

  return (
    <aside className="fixed top-16 left-0 h-[calc(100vh-4rem)] w-60 border-r bg-white">
      <div className="p-3">
        <nav className="space-y-1">
          <NavLink
            to="/dashboard"
            className={`${linkBase} ${
              pathname.startsWith("/dashboard") ? active : inactive
            }`}
          >
            <span>📊</span> Dashboard
          </NavLink>

          <NavLink
            to="/users"
            className={`${linkBase} ${
              pathname.startsWith("/users") ? active : inactive
            }`}
          >
            <span>👥</span> Users
          </NavLink>

          {/* Add more sections later */}
          {/* <NavLink to="/analytics" className=...>📈 Analytics</NavLink> */}
          {/* <NavLink to="/settings" className=...>⚙️ Settings</NavLink> */}
        </nav>
      </div>
    </aside>
  );
}
