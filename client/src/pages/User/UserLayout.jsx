import React from "react";
import { Outlet } from "react-router-dom";
import UserSidebar from "../../components/User/UserSidebar";

function UserLayout() {
  return (
    <div
      className="
      min-h-screen
      bg-gradient-to-br
      from-[rgb(59_130_246_/_0.05)]
      via-indigo-50
      to-purple-100
      relative
      overflow-hidden
      "
    >
      {/* ⭐ Background Glow */}
      <div className="absolute top-[-200px] left-[-200px] w-[500px] h-[500px] bg-purple-300 opacity-20 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-200px] right-[-200px] w-[500px] h-[500px] bg-indigo-300 opacity-20 blur-[120px] rounded-full"></div>

      {/* ✅ Sidebar */}
      <UserSidebar />

      {/* ✅ Main Content */}
      <main className="md:ml-64 p-6 md:p-10 relative z-10 min-h-screen">

        {/* ❌ Navbar completely removed */}

        {/* 🔥 Page Content */}
        <Outlet />

      </main>
    </div>
  );
}

export default React.memo(UserLayout);