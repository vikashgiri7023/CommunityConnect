import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";

export default function Sidebar({ collapsed, setCollapsed }) {

  const menuItems = [
  { name: "Dashboard", icon: <LayoutDashboard size={20} />, path: "/admin/dashboard" },

  { name: "Users", icon: <Users size={20} />, path: "/admin/customers" },   // ⭐ customers page

  { name: "Technicians", icon: <Users size={20} />, path: "/admin/technicians" }, // ⭐ new page

  { name: "Tasks", icon: <ClipboardList size={20} />, path: "/admin/tasks" },

  { name: "Technician Requests", icon: <Users size={20} />, path: "/admin/technician-requests" },

  { name: "Notifications", icon: <Bell size={20} />, path: "/admin/notifications" },

  { name: "Settings", icon: <Settings size={20} />, path: "/admin/settings" },
];

  return (
    <motion.div
      animate={{ width: collapsed ? 80 : 280 }}
      transition={{ type: "spring", stiffness: 120, damping: 18 }}
      className="fixed top-0 left-0 h-screen z-40"
    >

      {/* Gradient Background */}
      <div className="absolute inset-0 rounded-tr-3xl
      bg-gradient-to-b
      from-blue-400
      via-blue-500
      to-indigo-500
      shadow-2xl" />

      <div className="relative h-full flex flex-col text-white backdrop-blur-xl">

        {/* LOGO */}
        <div className="flex items-center justify-between px-6 py-6">

          {!collapsed && (
            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xl font-bold tracking-wide"
            >
              CommunityConnect
            </motion.h1>
          )}

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="opacity-80 hover:opacity-100 transition"
          >
            {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        {/* MENU */}
        <div className="flex-1 px-3 space-y-2">

          {menuItems.map((item, index) => (
            <NavLink key={index} to={item.path}>
              {({ isActive }) => (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className={`relative flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300
                  ${isActive ? "bg-white/30 backdrop-blur-xl shadow-lg" : "hover:bg-white/15"}`}
                >

                  {/* Active Left Indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute left-0 top-2 bottom-2 w-1 bg-white rounded-full"
                    />
                  )}

                  <div className="transition-all duration-300 hover:drop-shadow-[0_0_8px_white]">
                    {item.icon}
                  </div>

                  {!collapsed && (
                    <span className="text-sm font-semibold tracking-wide">
                      {item.name}
                    </span>
                  )}
                </motion.div>
              )}
            </NavLink>
          ))}

        </div>

        {/* FOOTER */}
        {!collapsed && (
          <div className="p-6 text-xs text-blue-100">
            © 2026 CommunityConnect
          </div>
        )}

      </div>
    </motion.div>
  );
}