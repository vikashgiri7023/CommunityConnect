import { useEffect, useState, useRef, useCallback } from "react";
import { Bell } from "lucide-react";
import axios from "../../utils/axiosConfig";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function NotificationBell() {

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  const menuRef = useRef(null);
  const socketRef = useRef(null);
  const navigate = useNavigate();

  const playSound = () => {
    const audio = new Audio("/notification.wav");
    audio.volume = 0.5;
    audio.play().catch(() => {});
  };

  /* ⭐ SMART TIME */
  const getTimeAgo = (date) => {
    const diff = Math.floor((Date.now() - new Date(date)) / 1000);
    if (diff < 60) return "Just now";
    if (diff < 3600) return Math.floor(diff / 60) + " min ago";
    if (diff < 86400) return Math.floor(diff / 3600) + " hr ago";
    return new Date(date).toLocaleDateString();
  };

  /* ⭐ FETCH USER NOTIFICATIONS */
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get("/notifications/user");
      setNotifications(res.data || []);
    } catch {
      console.log("Notification error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  /* ⭐ SOCKET REALTIME */
  useEffect(() => {

    socketRef.current = io("http://localhost:5000", {
      transports: ["websocket"],
    });

    socketRef.current.on("newNotification", (data) => {

      fetchNotifications();
      playSound();

      toast.success(data?.title || "New Notification 🔔");

    });

    return () => socketRef.current.disconnect();

  }, [fetchNotifications]);

  /* ⭐ OUTSIDE CLICK */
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

  /* ⭐ MARK AS READ + NAVIGATE */
  const handleClick = async (note) => {

    try {
      await axios.put(`/notifications/${note._id}/read`);
    } catch {}

    setOpen(false);

    if (note.relatedId) {
      navigate(`/task/${note.relatedId}`);
    }
  };

  const unreadCount =
    notifications.filter((n) => !n.read).length;

  return (
    <div className="relative" ref={menuRef}>

      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-full hover:bg-gray-200 transition"
      >
        <Bell size={22} />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1
          bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      <div className={`absolute right-0 mt-3 w-96 bg-white rounded-3xl
      shadow-2xl transition-all duration-200 z-50
      ${open ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}`}>

        <div className="p-4 border-b font-semibold flex justify-between">
          <span>CommunityConnect</span>
          <span className="text-xs text-gray-400">
            {notifications.length} alerts
          </span>
        </div>

        <div className="max-h-96 overflow-y-auto">

          {loading && (
            <p className="p-6 text-center text-gray-400">
              Loading notifications...
            </p>
          )}

          {!loading && notifications.length === 0 && (
            <p className="p-6 text-center text-gray-400">
              No notifications yet 🔕
            </p>
          )}

          {notifications.map((note) => (

            <div
              key={note._id}
              onClick={() => handleClick(note)}
              className={`p-4 border-b cursor-pointer transition
              hover:bg-indigo-50 ${
                !note.read ? "bg-blue-50" : ""
              }`}
            >
              <p className="font-medium text-sm">
                {note.title}
              </p>

              <p className="text-xs text-gray-600 mt-1">
                {note.message}
              </p>

              <p className="text-[10px] text-gray-400 mt-2">
                {getTimeAgo(note.createdAt)}
              </p>
            </div>

          ))}

        </div>

      </div>
    </div>
  );
}