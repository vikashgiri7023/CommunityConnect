import { useEffect, useState, useCallback } from "react";
import axios from "../../utils/axiosConfig";
import { io } from "socket.io-client";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { X, Activity } from "lucide-react";

import StatsCard from "../../components/Admin/StatsCard";
import TaskChart from "../../components/Admin/TaskChart";
import CompletionChart from "../../components/Admin/CompletionChart";
import TaskTable from "../../components/Admin/TaskTable";
import SkeletonCard from "../../components/Admin/SkeletonCard";

export default function AdminDashboard() {

  const [data, setData] = useState({
    stats: {},
    charts: {},
    tables: {}
  });

  const [loading, setLoading] = useState(true);
  const [liveOpen, setLiveOpen] = useState(false);
  const [activities, setActivities] = useState([]);

  const addActivity = (msg) => {
    setActivities(prev => [
      { id: Date.now(), message: msg },
      ...prev.slice(0, 14)
    ]);
  };

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await axios.get("/admin/dashboard");

      setData({
        stats: res?.data?.stats || {},
        charts: res?.data?.charts || {},
        tables: res?.data?.tables || {}
      });

    } catch (err) {
      toast.error("Dashboard load failed ❌");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    const socket = io("http://localhost:5000", {
      transports: ["websocket"]
    });

    socket.on("dashboardUpdate", () => {
      fetchDashboard();
      addActivity("Dashboard refreshed");
    });

    socket.on("taskCreated", () => {
      fetchDashboard();
      addActivity("New Task Created");
    });

    socket.on("taskCompleted", () => {
      fetchDashboard();
      addActivity("Task Completed");
    });

    return () => socket.disconnect();
  }, [fetchDashboard]);

  const stats = data.stats || {};
  const chartData = data?.charts?.tasksPerCategory || [];
  const latestTasks = data?.tables?.latestTasks || [];
  const completionRatio = Number(stats?.completionRatio || 0);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good Morning ☀️" :
    hour < 18 ? "Good Afternoon 🌤️" :
    "Good Evening 🌙";

  return (
    <div className="w-full space-y-10">

      {/* HERO */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between flex-wrap gap-8 items-center"
      >
        <div>
          <h2 className="text-sm text-gray-500">{greeting}</h2>

          <h1 className="text-5xl font-extrabold
          bg-gradient-to-r from-blue-600 to-indigo-600
          bg-clip-text text-transparent">
            Admin Control Center
          </h1>

          <p className="text-gray-500 mt-3 text-sm">
            Real-time analytics and monitoring dashboard.
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: .95 }}
          onClick={() => setLiveOpen(true)}
          className="flex items-center gap-2 px-8 py-4 rounded-2xl
          bg-gradient-to-r from-blue-500 to-indigo-600
          text-white shadow-xl"
        >
          <Activity size={18} />
          Live Monitoring
        </motion.button>
      </motion.div>

      {/* STATS */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[...Array(4)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <StatsCard title="Users" value={stats.totalUsers || 0} />
          <StatsCard title="Technicians" value={stats.totalTechnicians || 0} />
          <StatsCard title="Tasks" value={stats.totalTasks || 0} />
          <StatsCard title="Completed" value={stats.completedTasks || 0} />
        </div>
      )}

      {/* ANALYTICS */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-white/90 backdrop-blur-sm 
p-5 rounded-2xl shadow-lg 
border border-indigo-100">
          <h3 className="mb-3 font-semibold text-gray-700 text-sm">
            Tasks By Category
          </h3>
          <TaskChart data={chartData} />
        </div>

        <div className="bg-white/90 backdrop-blur-sm 
p-5 rounded-2xl shadow-lg 
border border-indigo-100">
          <h3 className="mb-3 font-semibold text-gray-700 text-sm">
            Completion Rate
          </h3>
          <CompletionChart ratio={completionRatio} />
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white p-8 rounded-3xl shadow-xl">
        <h3 className="text-xl font-semibold mb-6">
          Latest Tasks
        </h3>
        <TaskTable tasks={latestTasks} />
      </div>

      {/* LIVE PANEL */}
      <AnimatePresence>
        {liveOpen && (
          <motion.div
            initial={{ x: 400 }}
            animate={{ x: 0 }}
            exit={{ x: 400 }}
            className="fixed top-0 right-0 h-full w-96
            bg-white shadow-2xl border-l p-8 z-50"
          >
            <div className="flex justify-between mb-6">
              <h2 className="font-bold">Live Activity</h2>
              <button onClick={() => setLiveOpen(false)}>
                <X />
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto">
              {activities.length === 0 && (
                <p className="text-gray-400">Waiting...</p>
              )}

              {activities.map(a => (
                <div key={a.id} className="p-3 rounded-xl bg-blue-50">
                  {a.message}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}