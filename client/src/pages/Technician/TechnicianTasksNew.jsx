import ChatBox from "../../components/ChatBox";
import TechnicianSidebar from "../../components/TechnicianSidebar";
import { useEffect, useState } from "react";
import axios from "../../utils/axiosConfig";
import { motion, AnimatePresence } from "framer-motion";

import {
  Play,
  CheckCircle,
  Eye,
  ClipboardList,
  MessageCircle,
  MapPin,
  X
} from "lucide-react";


// ✅ InfoCard
const InfoCard = ({ icon, label, value }) => (
  <div className="bg-white/70 p-4 rounded-xl shadow-sm hover:shadow-md transition">
    <p className="text-xs text-gray-500 mb-1">
      {icon} {label}
    </p>
    <p className="font-semibold text-gray-800 text-sm">
      {value || "-"}
    </p>
  </div>
);


const TechnicianTasksNew = () => {
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);

  // ✅ STEP 2: GLOBAL CHAT STATE
  const [chatOpen, setChatOpen] = useState(false);

  const fetchTasks = async () => {
    const res = await axios.get("/tasks/my");
    setTasks(res.data);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const acceptedTasks = tasks.filter(t => t.status === "Accepted");
  const inProgressTasks = tasks.filter(t => t.status === "In Progress");
  const quoteSelectedTasks = tasks.filter(t => t.status === "Quote Selected");

  const startTask = async (id) => {
  try {
    await axios.put(`/tasks/${id}/start`);
    fetchTasks();
  } catch (err) {
    console.log(err);
  }
};

const completeTask = async (id) => {
  try {
    await axios.put(`/tasks/${id}/complete`);
    fetchTasks();
  } catch (err) {
    console.log(err);
  }
};

const acceptTask = async (id) => {
  try {
    await axios.put(`/tasks/${id}/accept`);
    fetchTasks();
  } catch (err) {
    console.log(err);
  }
};

  // 🔥 TASK CARD
  const TaskCard = ({ task, type }) => {
    const statusConfig = {
      "Accepted": {
        color: "bg-green-100 text-green-700",
        dot: "bg-green-500"
      },
      "In Progress": {
        color: "bg-blue-100 text-blue-700",
        dot: "bg-blue-500"
      },
      "Quote Selected": {
        color: "bg-purple-100 text-purple-700",
        dot: "bg-purple-500"
      }
    };

    const config = statusConfig[task.status] || {};

    return (
      <motion.div
        whileHover={{ y: -8, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="relative bg-white/70 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-white/30 hover:shadow-2xl transition"
      >

        <span className={`absolute top-4 right-4 w-3 h-3 rounded-full ${config.dot} animate-pulse`} />

        <h3 className="font-bold text-lg">{task.title}</h3>

        <p className="flex items-center gap-2 text-sm text-gray-500 mt-1">
          <MapPin size={14}/> {task.location}
        </p>

        <span className={`text-xs px-3 py-1 rounded-full ${config.color} mt-2 inline-block`}>
          {task.status}
        </span>

        <div className="flex gap-3 mt-5 flex-wrap">

          {type === "Quote Selected" && (
            <button
              onClick={() => acceptTask(task._id)}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2 rounded-xl flex items-center gap-2"
            >
              <CheckCircle size={16}/> Accept
            </button>
          )}

          {type === "Accepted" && (
            <button
              onClick={() => startTask(task._id)}
              className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-2 rounded-xl flex items-center gap-2"
            >
              <Play size={16}/> Start
            </button>
          )}

          {type === "In Progress" && (
            <button
              onClick={() => completeTask(task._id)}
              className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-xl flex items-center gap-2"
            >
              <CheckCircle size={16}/> Complete
            </button>
          )}

          <button
            onClick={() => setSelectedTask(task)}
            className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-xl flex items-center gap-2"
          >
            <Eye size={16}/> View
          </button>

        </div>

      </motion.div>
    );
  };

  const Section = ({ title, color, tasks, type }) => (
    <div className="mb-10">
      <h2 className={`text-xl font-bold mb-4 ${color}`}>
        {title} ({tasks.length})
      </h2>

      {tasks.length === 0 ? (
        <div className="bg-white p-6 rounded-xl shadow text-gray-500 flex items-center gap-2">
          <ClipboardList size={18}/> No Tasks
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {tasks.map(t => (
            <TaskCard key={t._id} task={t} type={type}/>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-100 to-blue-100">

      <TechnicianSidebar />

      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-6">📌 My Tasks</h1>

        <Section title="🔵 Quote Selected" color="text-blue-600" tasks={quoteSelectedTasks} type="Quote Selected"/>
        <Section title="🟢 Accepted" color="text-green-600" tasks={acceptedTasks} type="Accepted"/>
        <Section title="🟡 In Progress" color="text-yellow-600" tasks={inProgressTasks} type="In Progress"/>
      </div>

      {/* 🔥 MODAL */}
      <AnimatePresence>
        {selectedTask && (
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50"
          >

            <motion.div
              className="bg-white/80 backdrop-blur-2xl p-8 rounded-3xl w-[550px] shadow-xl"
            >

              <div className="flex justify-between mb-5">
                <h2 className="text-xl font-bold">{selectedTask.title}</h2>
                <X onClick={() => {
  setSelectedTask(null);
  setChatOpen(false);
}}  className="cursor-pointer"/>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <InfoCard icon="📍" label="Location" value={selectedTask.location} />
                <InfoCard icon="💰" label="Budget" value={`₹${selectedTask.reward}`} />
                <InfoCard icon="📂" label="Category" value={selectedTask.category} />
                <InfoCard icon="⚡" label="Urgency" value={selectedTask.urgency} />
                <InfoCard icon="📅" label="Deadline" value={selectedTask.deadline || "Not set"} />
                <InfoCard icon="⏰" label="Slot" value={selectedTask.preferredSlot} />
              </div>

              {selectedTask.description && (
                <div className="mt-5">
                  <p className="text-sm font-semibold">📝 Description</p>
                  <p className="text-gray-600 text-sm">{selectedTask.description}</p>
                </div>
              )}

              <div className="mt-6 flex justify-between">

                {/* ✅ UPDATED BUTTON */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  onClick={() => setChatOpen(true)}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-5 py-2 rounded-xl flex items-center gap-2 shadow"
                >
                  <MessageCircle size={16}/> Chat
                </motion.button>

                <button
                  onClick={() => setSelectedTask(null)}
                  className="bg-gray-200 px-4 py-2 rounded-xl"
                >
                  Close
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ✅ STEP 4: CHATBOX */}
      {chatOpen && selectedTask && (
  <ChatBox taskId={selectedTask._id} hideButton />
)}

    </div>
  );
};

export default TechnicianTasksNew;