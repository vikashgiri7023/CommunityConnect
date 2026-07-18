import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell
} from "recharts";

import { motion } from "framer-motion";
import { BarChart3 } from "lucide-react";

export default function TaskChart({ data }) {

  const chartData = Array.isArray(data) ? data : [];

  const colors = [
    "#6366f1",
    "#8b5cf6",
    "#ec4899",
    "#f59e0b",
    "#10b981",
    "#3b82f6"
  ];

  if (chartData.length === 0) {
    return (
      <div className="h-72 flex items-center justify-center text-gray-400">
        No Task Data Available
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      whileHover={{ scale: 1.02 }}
      className="
      relative overflow-hidden rounded-3xl p-0
      bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50
      border border-indigo-100
      shadow-xl hover:shadow-2xl
      transition-all duration-300
      "
    >

      {/* ⭐ Glow Effects */}
      <div className="
      absolute -top-20 -right-20 w-72 h-72
      bg-purple-400 opacity-20 blur-3xl rounded-full
      "></div>

      <div className="
      absolute -bottom-20 -left-20 w-72 h-72
      bg-indigo-400 opacity-20 blur-3xl rounded-full
      "></div>

      {/* ⭐ Header */}
      <div className="flex justify-between items-center mb-8">

        <div className="flex items-center gap-3">

          <div className="
          w-11 h-11 rounded-xl
          bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500
          flex items-center justify-center
          shadow-lg">
            <BarChart3 className="text-white" size={20} />
          </div>
          <h2 className="
          text-2xl font-bold
          bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500
          bg-clip-text text-transparent
          tracking-tight
          ">
            Tasks By Category
          </h2>

          

        </div>

        <span className="
        text-xs px-4 py-1.5 rounded-full
        bg-gradient-to-r from-indigo-100 to-purple-100
        text-indigo-700 font-semibold
        border border-indigo-200
        shadow-sm
        ">
          Analytics
        </span>

      </div>

      {/* ⭐ Chart */}
      <ResponsiveContainer width="100%" height={355}>
        <BarChart data={chartData}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#e5e7eb"
          />

          <XAxis
            dataKey="_id"
            tickFormatter={(v)=> v?.toUpperCase()}
            axisLine={false}
            tickLine={false}
            tick={{ fill:"#6b7280", fontSize:12 }}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill:"#6b7280", fontSize:12 }}
          />

          <Tooltip
            contentStyle={{
              borderRadius:14,
              border:"1px solid #e5e7eb",
              boxShadow:"0 20px 40px rgba(0,0,0,0.15)"
            }}
          />

          <Bar
            dataKey="count"
            radius={[14,14,0,0]}
            animationDuration={900}
          >
            {
              chartData.map((entry,index)=>(
                <Cell
                  key={index}
                  fill={colors[index % colors.length]}
                />
              ))
            }
          </Bar>

        </BarChart>
      </ResponsiveContainer>

    </motion.div>
  );
}