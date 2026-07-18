import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function TaskLimitPage() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-200 via-purple-200 to-pink-200">

      {/* 🔥 BACKGROUND GLOW */}
      <div className="absolute w-[600px] h-[600px] bg-purple-400/30 blur-[120px] rounded-full top-[-100px] left-[-100px]" />
      <div className="absolute w-[500px] h-[500px] bg-pink-400/30 blur-[120px] rounded-full bottom-[-100px] right-[-100px]" />

      {/* CARD */}
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 60 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 max-w-xl w-full bg-white/60 backdrop-blur-2xl rounded-[32px] shadow-[0_25px_80px_rgba(0,0,0,0.25)] p-12 text-center border border-white/30"
      >

        {/* ICON WITH GLOW */}
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ repeat: Infinity, duration: 3 }}
          className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white text-3xl shadow-lg"
        >
          🚧
        </motion.div>

        {/* TITLE */}
        <h1 className="text-4xl font-extrabold text-gray-800 mb-3 tracking-tight">
          Task Limit Reached
        </h1>

        {/* SUBTEXT */}
        <p className="text-gray-600 mb-8 leading-relaxed">
          You're doing great! 🚀 <br />
          Complete or close an existing task to unlock new opportunities.
        </p>

        {/* BUTTONS */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">

          {/* PRIMARY */}
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/user/my-tasks")}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            🚀 Manage Tasks
          </motion.button>

          {/* SECONDARY */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/user/dashboard")}
            className="px-8 py-3 rounded-xl bg-white/70 backdrop-blur border border-gray-200 text-gray-700 font-medium hover:bg-gray-100 transition"
          >
            ⬅ Back to Home
          </motion.button>

        </div>

        {/* FOOTER TEXT */}
        <p className="text-xs text-gray-400 mt-8">
          Need more tasks? Upgrade your plan soon 🚀
        </p>

      </motion.div>
    </div>
  );
}