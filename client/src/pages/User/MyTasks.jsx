import { useEffect, useState, useRef, useMemo } from "react";
import axios from "../../utils/axiosConfig";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { motion } from "framer-motion";
import { Search, PlusCircle } from "lucide-react";

export default function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const socketRef = useRef(null);
  

  const user =
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(sessionStorage.getItem("user")) ||
    {};

  const fetchMyTasks = async () => {
    try {
      const res = await axios.get("/tasks");

      const myTasks = res.data.filter(
        (task) => task.postedBy?._id === user._id
      );

      setTasks(myTasks);
    } catch (error) {
      toast.error("Failed to load tasks");
      setTasks([]);
    }
  };
  

  useEffect(() => {
    fetchMyTasks();
  }, []);

  useEffect(() => {
    socketRef.current = io("http://localhost:5000");

    socketRef.current.on("dashboardUpdate", () => {
      fetchMyTasks();
    });

    return () => socketRef.current.disconnect();
  }, []);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) =>
      t.title.toLowerCase().includes(search.toLowerCase())
    );
  }, [tasks, search]);

  const open = tasks.filter((t) => t.status === "Open").length;
  const progress = tasks.filter((t) => t.status === "In Progress").length;
  const completed = tasks.filter(
  (t) => t.status === "Completed" || t.status === "Payment Released"
).length;
const getStatusStyle = (status) => {
  switch (status) {
    case "Completed":
      return "bg-green-500/10 text-green-600";
    case "In Progress":
      return "bg-yellow-500/10 text-yellow-600";
    default:
      return "bg-blue-500/10 text-blue-600";
  }
};

const getUrgencyColor = (urgency) => {
  switch (urgency) {
    case "High":
      return "text-red-500";
    case "Medium":
      return "text-yellow-500";
    default:
      return "text-green-500";
  }
};

const getQuoteInfo = (task) => {
  const count = task.quotes?.length || 0;
  if (count === 0) return null;
  const best = Math.min(...task.quotes.map(q => q.price));
  return { count, best };
};
  const cardStyles = [
    {
      label: "Open",
      value: open,
      border: "border-t-blue-500",
      bg: "from-blue-100 via-blue-50 to-indigo-100",
      text: "text-blue-700",
    },
    {
      label: "In Progress",
      value: progress,
      border: "border-t-orange-500",
      bg: "from-orange-100 via-orange-50 to-yellow-100",
      text: "text-orange-600",
    },
    {
      label: "Completed",
      value: completed,
      border: "border-t-green-500",
      bg: "from-green-100 via-green-50 to-emerald-100",
      text: "text-green-700",
    },
  ];

  return (
    <div className="w-full">

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12"
      >
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          My Tasks 🚀
        </h1>
        <p className="text-gray-500 mt-2">
          Manage and track your submitted tasks
        </p>
      </motion.div>

      {/* ⭐⭐⭐ COLOR UPGRADED CARDS ⭐⭐⭐ */}
      <div className="grid sm:grid-cols-3 gap-6 mb-10">
        {cardStyles.map((item, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -6, scale: 1.02 }}
            className={`
              p-6 rounded-3xl
              bg-gradient-to-br ${item.bg}
              border-t-4 ${item.border}
              shadow-lg hover:shadow-2xl
              transition-all duration-300
              backdrop-blur-xl
            `}
          >
            <p className="text-gray-600 text-sm font-medium">
              {item.label}
            </p>

            <h2 className={`text-5xl font-extrabold mt-2 ${item.text}`}>
              {item.value}
            </h2>

            <p className="text-xs text-gray-400 mt-1">
              Updated just now
            </p>
          </motion.div>
        ))}
      </div>

      <div className="relative mb-8 max-w-md">
        <Search size={18} className="absolute left-3 top-3 text-gray-400" />
        <input
          type="text"
          placeholder="Search tasks..."
          className="w-full pl-10 pr-4 py-2 rounded-xl border shadow-sm focus:ring-2 focus:ring-blue-400 outline-none"
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredTasks.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl shadow-xl">
          <p className="text-gray-500 mb-6">
            No tasks found. Create your first task 🚀
          </p>
          <button
            onClick={() => navigate("/user/create-task/general")}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-2xl shadow-lg hover:scale-105 transition"
          >
            Create Task
          </button>
        </div>
      ) : (
        <div className="grid gap-8">
          {filteredTasks.map((task, index) => (
            <motion.div
              key={task._id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.02 }}
              className="bg-white p-6 rounded-3xl shadow-2xl"
            >
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-xl font-semibold text-gray-800">
                  {task.title}
                </h3>

                <span
                  className={`px-4 py-1 rounded-full text-sm font-medium ${getStatusStyle(
                    task.status
                  )}`}
                >
                  {task.status === "Quote Selected"
                    ? "Quote Selected — Pay Now"
                    : task.status}
                </span>
              </div>

              <p className="text-gray-600 mb-4 line-clamp-2">
                {task.description}
              </p>

              {/* ⭐ CHANGE-2 Quote notification */}
              {task.status === "Open" && task.quotes?.length > 0 && (
                <div className="bg-green-50 border border-green-200
                text-green-700 p-3 rounded-xl mb-4 text-sm font-medium">
                  {getQuoteInfo(task).count} technicians sent quotes •
                  Best Price ₹{getQuoteInfo(task).best}
                </div>
              )}

              <div className="flex flex-wrap gap-6 text-sm text-gray-600">
                <div>📂 {task.category}</div>
                <div className={getUrgencyColor(task.urgency)}>
                  ⚡ {task.urgency}
                </div>
                <div>📍 {task.location}</div>
                <div>👤 {task.assignedTo?.name || "Not Assigned"}</div>
              </div>

              <div className="flex items-center gap-4 mt-4">

  <button
  onClick={() => navigate(`/user/task/${task._id}`)}
  className="text-blue-600 hover:underline font-medium"
>
  View Details →
</button>

</div>
            </motion.div>
          ))}
        </div>
      )}

      <button
        onClick={() => navigate("/user/create-task/general")}
        className="fixed bottom-8 right-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition"
      >
        <PlusCircle size={24} />
      </button>

    </div>
  );
}