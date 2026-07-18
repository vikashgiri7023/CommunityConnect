import { Outlet } from "react-router-dom";
import { useState } from "react";
import Sidebar from "./Sidebar";
import NotificationBell from "./NotificationBell";
import ProfileMenu from "./ProfileMenu";
import { motion } from "framer-motion";

export default function DashboardLayout() {

  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen relative overflow-hidden
    bg-gradient-to-br
    from-blue-100
    via-indigo-100
    to-blue-200">

      {/* BG GLOW */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px]
      bg-blue-400/30 blur-[140px] rounded-full -z-10"/>

      <div className="absolute bottom-0 right-0 w-[600px] h-[600px]
      bg-indigo-400/30 blur-[150px] rounded-full -z-10"/>

      {/* SIDEBAR */}
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* MAIN */}
      <div
        className={`transition-all duration-300
        ${collapsed ? "ml-20" : "ml-72"}`}
      >

        {/* NAVBAR */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="sticky top-0 z-30 flex justify-between items-center
          bg-white/60 backdrop-blur-2xl
          border-b border-white/40
          px-10 py-5 shadow-lg"
        >
          <div>
            <h1 className="text-2xl font-bold
            bg-gradient-to-r from-blue-600 to-indigo-600
            bg-clip-text text-transparent">
              Admin Panel
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Manage your platform 🚀
            </p>
          </div>

          <div className="flex items-center gap-6">
            <NotificationBell />
            <ProfileMenu />
          </div>
        </motion.header>

        {/* ⭐ IMPORTANT — OUTLET */}
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-10 min-h-[calc(100vh-90px)]"
        >
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </motion.main>

      </div>
    </div>
  );
}