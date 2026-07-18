import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { motion } from "framer-motion";
import { CheckCircle } from "lucide-react";

export default function CompletionChart({ ratio = 0 }) {

  const data = [
    { name: "Completed", value: ratio },
    { name: "Remaining", value: 100 - ratio },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ duration: 0.4 }}
      className="
      relative overflow-hidden
      rounded-3xl p-8
      bg-gradient-to-br from-emerald-50 via-white to-indigo-50
      border border-emerald-100
      shadow-xl hover:shadow-2xl
      transition-all duration-300
      "
    >

      {/* ⭐ Glow Effect */}
      <div className="
      absolute -top-20 -right-20 w-60 h-60
      bg-gradient-to-br from-emerald-400 to-indigo-500
      opacity-10 blur-3xl rounded-full
      "></div>

      {/* ⭐ Header */}
      <div className="flex justify-between items-center mb-8">

        <div className="flex items-center gap-3">

          <div className="
          w-10 h-10 rounded-xl
          bg-gradient-to-br from-emerald-500 to-indigo-500
          flex items-center justify-center
          shadow-md
          ">
            <CheckCircle className="text-white" size={18} />
          </div>

          <h2 className="
          text-xl font-bold
          bg-gradient-to-r from-emerald-600 to-indigo-600
          bg-clip-text text-transparent
          ">
            Completion Ratio
          </h2>

        </div>

        <span className="
        text-xs px-4 py-1.5 rounded-full
        bg-gradient-to-r from-emerald-100 to-indigo-100
        text-emerald-700 font-semibold
        border border-emerald-200
        shadow-sm
        ">
          Live
        </span>

      </div>

      {/* ⭐ Chart */}
      <div className="relative flex justify-center items-center">

        <ResponsiveContainer width="100%" height={260}>
          <PieChart>

            <defs>
              <linearGradient id="premiumGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="50%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>

            <Pie
              data={data}
              dataKey="value"
              innerRadius={75}
              outerRadius={100}
              paddingAngle={5}
              cornerRadius={12}
              animationDuration={1200}
            >
              <Cell fill="url(#premiumGrad)" />
              <Cell fill="#e5e7eb" />
            </Pie>

            <Tooltip
              contentStyle={{
                borderRadius: 14,
                border: "1px solid #e5e7eb",
                boxShadow: "0 15px 40px rgba(0,0,0,0.15)",
              }}
            />

          </PieChart>
        </ResponsiveContainer>

        {/* ⭐ Center Content */}
        <div className="absolute flex flex-col items-center">

          <span className="
          text-4xl font-bold
          bg-gradient-to-r from-emerald-600 via-indigo-600 to-purple-600
          bg-clip-text text-transparent
          ">
            {ratio}%
          </span>

          <span className="text-xs text-gray-400 tracking-wide">
            Completed Tasks
          </span>

        </div>

      </div>

      {/* ⭐ Footer Analytics */}
      <div className="mt-6 flex justify-between text-xs text-gray-400">
        <span>System Updated</span>
        <span className="text-emerald-600 font-semibold">
          Performance Good
        </span>
      </div>

    </motion.div>
  );
}