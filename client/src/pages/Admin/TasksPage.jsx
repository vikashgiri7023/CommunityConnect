import { useEffect, useState } from "react";
import axios from "../../utils/axiosConfig";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { Search, Trash2, UserPlus } from "lucide-react";


export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  /* ================= FETCH TASKS ================= */
  const fetchTasks = async () => {
    try {
      const res = await axios.get("/admin/tasks");
      setTasks(res.data?.tasks || []);
    } catch {
      toast.error("Failed to load tasks");
      setTasks([]);
    }
  };

  /* ================= FETCH TECHNICIANS ================= */
  const fetchTechnicians = async () => {
    try {
      const res = await axios.get("/admin/users?limit=1000");
      const users = res.data?.users || [];
      const onlyTech = users.filter(
        (user) => user.role === "technician"
      );
      setTechnicians(onlyTech);
    } catch {
      toast.error("Failed to load technicians");
      setTechnicians([]);
    }
  };

  /* ================= ASSIGN ================= */
  const assignTechnician = async (taskId, technicianId) => {
    try {
      await axios.put(`/admin/tasks/${taskId}/assign`, {
        technicianId,
      });
      toast.success("Technician Assigned 🚀");
      fetchTasks();
    } catch {
      toast.error("Assignment failed");
    }
  };

  /* ================= DELETE ================= */
  const deleteTask = async (id) => {
    try {
      await axios.delete(`/admin/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
      toast.success("Task deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchTechnicians();
  }, []);

  const filteredTasks = tasks.filter((task) => {
    return (
      task.title.toLowerCase().includes(search.toLowerCase()) &&
      (statusFilter === "" || task.status === statusFilter)
    );
  });

  /* ================= STATUS BADGE ================= */
  const statusBadge = (status) => {
    const styles = {
      Open: "bg-blue-100 text-blue-700",
      "In Progress": "bg-yellow-100 text-yellow-700",
      Completed: "bg-green-100 text-green-700",
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${
          styles[status] || "bg-gray-100 text-gray-600"
        }`}
      >
        {status}
      </span>
    );
  };

  /* ================= ROLE COLORS ================= */
  const roleBadge = (tech) => {
    const role = tech.skills?.[0];

    const roleColors = {
      electrician: "bg-yellow-100 text-yellow-700",
      plumber: "bg-blue-100 text-blue-700",
      cleaning: "bg-green-100 text-green-700",
      repair: "bg-purple-100 text-purple-700",
    };

    return roleColors[role] || "bg-gray-100 text-gray-600";
  };
return (

  <div className="space-y-8">

  <div>
    <h1 className="text-3xl font-bold">
      Tasks Management 🚀
    </h1>
    <p className="text-gray-500 mt-2">
      Assign and monitor community tasks
    </p>
  </div>

    {/* FILTERS */}
    <div className="flex flex-wrap gap-4 mb-8">
      <div className="relative">
        <Search size={18} className="absolute left-3 top-3 text-gray-400" />
        <input
          type="text"
          placeholder="Search tasks..."
          className="pl-10 pr-4 py-2 rounded-xl border bg-white shadow-sm focus:ring-2 focus:ring-blue-400"
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <select
        className="px-4 py-2 rounded-xl border bg-white shadow-sm focus:ring-2 focus:ring-blue-400"
        onChange={(e) => setStatusFilter(e.target.value)}
      >
        <option value="">All Status</option>
        <option value="Open">Open</option>
        <option value="In Progress">In Progress</option>
        <option value="Completed">Completed</option>
      </select>
    </div>

    {/* TABLE */}
    <div className="rounded-3xl overflow-hidden bg-white shadow-2xl border">

      <div className="grid grid-cols-5 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 font-semibold">
        <div>Title</div>
        <div>Status</div>
        <div>Posted By</div>
        <div>Assigned To</div>
        <div>Actions</div>
      </div>

      {filteredTasks.length === 0 && (
        <div className="text-center py-10 text-gray-500">
          No tasks found
        </div>
      )}

      {filteredTasks.map((task, index) => (
        <motion.div
          key={task._id}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          whileHover={{ scale: 1.01 }}
          className="grid grid-cols-5 px-6 py-5 border-b hover:bg-blue-50 transition-all duration-200"
        >
          <div className="font-medium text-gray-800">
            {task.title}
          </div>

          <div>{statusBadge(task.status)}</div>

          <div className="text-gray-600">
            {task.postedBy?.name}
          </div>

          <div>
            {task.assignedTo ? (
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${roleBadge(
                  task.assignedTo
                )}`}
              >
                {task.assignedTo.name}
              </span>
            ) : (
              <div className="flex items-center gap-2">
                <UserPlus size={16} className="text-indigo-500" />
                <select
                  defaultValue=""
                  onChange={(e) =>
                    assignTechnician(task._id, e.target.value)
                  }
                  className="px-3 py-1 rounded-xl border bg-white shadow-sm text-sm hover:border-indigo-400 focus:ring-2 focus:ring-indigo-300"
                >
                  <option value="" disabled>
                    Assign
                  </option>
                  {technicians.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <button
              onClick={() => deleteTask(task._id)}
              className="text-red-500 hover:text-red-700 transition"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </motion.div>
      ))}
    </div>

  </div>

);
  
}