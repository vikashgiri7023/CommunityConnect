import { Home, ClipboardList, Wrench, FileSearch } from "lucide-react";
import { NavLink } from "react-router-dom";

export default function UserSidebar() {

  const linkStyle = ({ isActive }) =>
    `flex items-center gap-3 px-5 py-3 rounded-xl transition-all duration-300 font-medium ${
      isActive
        ? "bg-white text-indigo-700 shadow-lg"
        : "text-white/80 hover:bg-white/20 hover:text-white"
    }`;

  return (
    <aside
      className="hidden md:flex md:flex-col
      fixed left-0 top-0
      w-64 h-screen
      bg-gradient-to-b from-indigo-600 via-purple-600 to-indigo-700
      shadow-2xl z-50"
    >
      {/* LOGO */}
      <div className="px-6 py-8 text-white text-2xl font-bold tracking-wide border-b border-white/20">
        CommunityConnect
      </div>

      {/* MENU */}
      <nav className="flex-1 px-4 py-6 space-y-3">

        <NavLink to="/user/dashboard" className={linkStyle}>
          <Home size={18}/>
          Dashboard
        </NavLink>

        <NavLink to="/user/my-tasks" className={linkStyle}>
          <ClipboardList size={18}/>
          My Tasks
        </NavLink>

        <NavLink to="/user/apply-technician" className={linkStyle}>
          <Wrench size={18}/>
          Become Technician
        </NavLink>
        <NavLink to="/user/technician-status" className={linkStyle}>
  <FileSearch size={18}/>
  Technician Status
</NavLink>

      </nav>

      {/* FOOTER */}
      <div className="p-5 text-xs text-white/60 border-t border-white/20">
        Hyperlocal Service Platform 🚀
      </div>
    </aside>
  );
}