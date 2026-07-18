import { useState, useRef, useEffect } from "react";
import { Bell, User, Settings, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function TopNavbar() {

  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const profileRef = useRef(null);

  const admin =
    JSON.parse(localStorage.getItem("user")) || {};

  /* OUTSIDE CLICK CLOSE */
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* LOGOUT */
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="flex items-center gap-6 relative">

      {/* 🔔 Bell */}
      <Bell className="cursor-pointer" />

      {/* 👤 Profile */}
      <div ref={profileRef} className="relative">

        <div
          onClick={() => setOpen(!open)}
          className="flex items-center gap-3 cursor-pointer"
        >
          <div className="w-10 h-10 rounded-full
          bg-gradient-to-r from-indigo-600 to-purple-600
          text-white flex items-center justify-center font-bold">
            {admin?.name?.charAt(0) || "A"}
          </div>

          <span className="font-semibold text-gray-700">
            {admin?.name || "Admin"}
          </span>
        </div>

        {open && (
          <div className="absolute right-0 mt-4 w-64 bg-white
          rounded-3xl shadow-2xl p-4 z-[9999]">

            <div className="pb-3 border-b mb-3">
              <p className="font-semibold">{admin?.name}</p>
              <p className="text-sm text-gray-500">
                {admin?.email}
              </p>
            </div>

            <button
            onClick={() => {
  setOpen(false);
  navigate("/admin/profile");
}}
              className="flex items-center gap-3 w-full px-3 py-2
              hover:bg-gray-100 rounded-xl"
            >
              <User size={18} />
              Profile
            </button>

            <button
              onClick={() => {
  setOpen(false);
  navigate("/admin/settings");
}}
              className="flex items-center gap-3 w-full px-3 py-2
              hover:bg-gray-100 rounded-xl"
            >
              <Settings size={18} />
              Settings
            </button>

            <button
              onClick={logout}
              className="flex items-center gap-3 w-full px-3 py-2
              hover:bg-red-100 text-red-600 rounded-xl"
            >
              <LogOut size={18} />
              Logout
            </button>

          </div>
        )}

      </div>
    </div>
  );
}