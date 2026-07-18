import { motion } from "framer-motion";

export default function StatsCard({ title, value }) {

  const colorMap = {
    Users: {
      bg: "from-blue-50 to-blue-100 border-blue-200",
      accent: "from-blue-500 to-blue-600",
      glow: "from-blue-400 to-blue-500"
    },
    Technicians: {
      bg: "from-purple-50 to-purple-100 border-purple-200",
      accent: "from-purple-500 to-purple-600",
      glow: "from-purple-400 to-purple-500"
    },
    Tasks: {
      bg: "from-orange-50 to-orange-100 border-orange-200",
      accent: "from-orange-500 to-orange-600",
      glow: "from-orange-400 to-orange-500"
    },
    Completed: {
      bg: "from-green-50 to-green-100 border-green-200",
      accent: "from-green-500 to-green-600",
      glow: "from-green-400 to-green-500"
    }
  };

  const theme = colorMap[title] || {
    bg: "from-gray-50 to-gray-100 border-gray-200",
    accent: "from-gray-400 to-gray-500",
    glow: "from-gray-300 to-gray-400"
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, scale: 1.03 }}
      transition={{ duration: 0.3 }}
      className={`
        relative overflow-hidden
        rounded-3xl p-7
        bg-gradient-to-br ${theme.bg}
        border
        shadow-lg hover:shadow-2xl
        transition-all duration-300
      `}
    >
      {/* ⭐ Top Accent Line */}
      <div className={`
        absolute top-0 left-0 w-full h-1
        bg-gradient-to-r ${theme.accent}
      `}></div>

      {/* ⭐ Soft Glow Circle */}
      <div className={`
        absolute -top-12 -right-12 w-44 h-44
        bg-gradient-to-br ${theme.glow}
        opacity-20 blur-3xl rounded-full
      `}></div>

      {/* ⭐ Title */}
      <p className="text-sm text-gray-500 font-medium tracking-wide">
        {title}
      </p>

      {/* ⭐ Value */}
      <h2 className="text-4xl font-bold mt-4 tracking-tight text-gray-800">
        {value}
      </h2>

      {/* ⭐ Footer */}
      <p className="text-xs text-gray-400 mt-3">
        Updated just now
      </p>
    </motion.div>
  );
}