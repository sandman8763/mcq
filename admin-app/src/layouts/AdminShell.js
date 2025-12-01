import Sidebar from "../components/Sidebar";

export default function AdminShell({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar is already global in App.js */}
      <Sidebar />
      <div className="pt-16 pl-60"> {/* leave room for navbar + sidebar */}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
