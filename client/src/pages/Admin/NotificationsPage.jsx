import { useEffect, useState } from "react";
import axios from "../../utils/axiosConfig";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle,
  Trash2,
  Search,
} from "lucide-react";


export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  /* ================= FETCH ================= */
  const fetchNotifications = async () => {
    try {
      setLoading(true);

      // ✅ FIXED ROUTE (NO /admin)
      const res = await axios.get("/notifications");

      setNotifications(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error(error.response?.data || error.message);
      toast.error("Failed to load notifications");
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  /* ================= MARK READ ================= */
  const markAsRead = async (id) => {
    try {
      await axios.put(`/notifications/${id}/read`);

      setNotifications((prev) =>
        prev.map((n) =>
          n._id === id ? { ...n, read: true } : n
        )
      );
    } catch (error) {
      console.error(error.response?.data || error.message);
      toast.error("Failed to mark as read");
    }
  };

  /* ================= DELETE ================= */
  const deleteNotification = async (id) => {
    try {
      await axios.delete(`/notifications/${id}`);

      setNotifications((prev) =>
        prev.filter((n) => n._id !== id)
      );
    } catch (error) {
      console.error(error.response?.data || error.message);
      toast.error("Delete failed");
    }
  };

  /* ================= FILTER LOGIC ================= */
  const filtered = notifications.filter((n) => {
    const matchSearch =
      n.title?.toLowerCase().includes(search.toLowerCase()) ||
      n.message?.toLowerCase().includes(search.toLowerCase());

    const matchFilter =
      filter === "all"
        ? true
        : filter === "unread"
        ? !n.read
        : n.read;

    return matchSearch && matchFilter;
  });

  const unreadCount = notifications.filter(
    (n) => !n.read
  ).length;

  return (

  <div className="space-y-8">

    {/* HEADER */}
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Notifications Center 🔔
        </h1>
        <p className="text-gray-500 mt-2">
          {unreadCount} unread notifications
        </p>
      </div>
    </div>

    {/* SEARCH & FILTER */}
    <div className="flex gap-4">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-3 text-gray-400" size={18}/>
        <input
          type="text"
          placeholder="Search notifications..."
          className="w-full pl-10 pr-4 py-3 rounded-xl border"
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <select
        className="px-4 py-3 rounded-xl border"
        onChange={(e) => setFilter(e.target.value)}
      >
        <option value="all">All</option>
        <option value="unread">Unread</option>
        <option value="read">Read</option>
      </select>
    </div>

    {/* LIST */}
    <AnimatePresence>
      {loading && (
        <div className="text-center py-20 text-gray-400">
          Loading...
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-20 text-gray-400">
          No notifications found
        </div>
      )}

      {filtered.map((n, index) => (
        <motion.div
          key={n._id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className={`p-6 rounded-3xl shadow-lg border transition 
            ${n.read ? "bg-white" : "bg-blue-50 border-blue-300"}`}
        >
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-semibold text-lg">{n.title}</h3>
              <p className="text-gray-600 mt-1">{n.message}</p>
              <p className="text-xs text-gray-400 mt-2">
                {new Date(n.createdAt).toLocaleString()}
              </p>
            </div>

            <div className="flex gap-3">
              {!n.read && (
                <button
                  onClick={() => markAsRead(n._id)}
                  className="text-green-600 hover:scale-110 transition"
                >
                  <CheckCircle size={20}/>
                </button>
              )}

              <button
                onClick={() => deleteNotification(n._id)}
                className="text-red-500 hover:scale-110 transition"
              >
                <Trash2 size={20}/>
              </button>
            </div>
          </div>
        </motion.div>
      ))}
    </AnimatePresence>

  </div>

);
}