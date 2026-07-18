import { useState, useRef, useEffect } from "react";
import { LogOut, User, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function ProfileMenu() {

  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const menuRef = useRef(null);

  /* ⭐ SAFE USER PARSE */
  let admin = {};
  try {
    admin = JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    admin = {};
  }

  /* ⭐ OUTSIDE CLICK CLOSE */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ⭐ LOGOUT */
  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate("/", { replace: true });
  };

  const goProfile = () => {
    setOpen(false);
    navigate("/admin/profile");
  };

  const goSettings = () => {
    setOpen(false);
    navigate("/admin/settings");
  };

  return (
    <div className="relative z-50" ref={menuRef}>

      {/* ⭐ AVATAR */}
      <button
        onClick={() => setOpen(prev => !prev)}
        className="flex items-center gap-3"
      >
        <div className="w-10 h-10 rounded-full
        bg-gradient-to-r from-blue-600 to-purple-600
        text-white flex items-center justify-center font-semibold">
          {admin?.name?.charAt(0) || "A"}
        </div>

        <span className="hidden md:block font-medium text-gray-700">
          {admin?.name || "Admin"}
        </span>
      </button>

      {/* ⭐ DROPDOWN */}
      {open && (
        <div className="absolute right-0 mt-4 w-60 bg-white
        rounded-2xl shadow-2xl border p-3">

          <div className="px-3 py-2 border-b mb-2">
            <p className="font-semibold">{admin?.name}</p>
            <p className="text-sm text-gray-500">{admin?.email}</p>
          </div>

          <button
            onClick={goProfile}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-100"
          >
            <User size={16}/>
            Profile
          </button>

          <button
            onClick={goSettings}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-100"
          >
            <Settings size={16}/>
            Settings
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-red-100 text-red-600"
          >
            <LogOut size={16}/>
            Logout
          </button>

        </div>
      )}

    </div>
  );
}