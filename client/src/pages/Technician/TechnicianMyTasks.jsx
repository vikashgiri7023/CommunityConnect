import { io } from "socket.io-client";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../../utils/axiosConfig";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

import {
  Clock,
  AlertCircle,
  MapPin,
  LayoutDashboard,
  Briefcase,
  DollarSign,
  Map as MapIcon,
  User,
  Phone,
  IndianRupee
} from "lucide-react";

import ChatBox from "../../components/ChatBox";

export default function TechnicianTaskDetail() {

  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);

  const user =
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(sessionStorage.getItem("user"));

  const userId = user?._id;

  const fetchTask = async () => {
    try {
      const res = await axios.get(`/tasks/${id}`);
      setTask(res.data);
    } catch {
      toast.error("Failed to load task");
    }
  };

  useEffect(() => {

    fetchTask();

    const socket = io("http://localhost:5000");

    socket.on("taskUpdated", (data) => {
      if (data?.taskId === id) {
        fetchTask();
      }
    });

    return () => socket.disconnect();

  }, [id]);

  const handleAccept = async () => {
    try {
      await axios.put(`/tasks/${id}/accept`);
      toast.success("Task Accepted");
      fetchTask();
    } catch (err) {
      toast.error(err.response?.data?.message || "Accept failed");
    }
  };

  const handleStart = async () => {
    try {
      await axios.put(`/tasks/${id}/start`);
      toast.success("Task moved to In Progress");
      fetchTask();
    } catch {
      toast.error("Failed to start task");
    }
  };

  const handleComplete = async () => {
    try {
      await axios.put(`/tasks/${id}/complete`);
      toast.success("Task Completed");
      fetchTask();
    } catch {
      toast.error("Failed to complete task");
    }
  };

  /* ⭐ SAFE LOADING */
  if (!task) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading Task...
      </div>
    );
  }

  /* ⭐ SAFE ASSIGNED CHECK */
  const assignedId =
    task.assignedTo?._id ||
    task.assignedTo ||
    null;

  const isMyTask =
    assignedId?.toString() === userId?.toString();

  const formattedDate = new Date(task.createdAt).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-blue-100 via-indigo-50 to-blue-200">

      {/* SIDEBAR */}
      <div className="w-72 bg-gradient-to-b from-blue-500 to-indigo-600 text-white p-6 rounded-r-3xl shadow-2xl">
        <h2 className="text-xl font-bold mb-12">CommunityConnect</h2>

        <div className="space-y-6 text-sm">
          <MenuItem icon={<LayoutDashboard size={16}/>} label="Dashboard" go={()=>navigate("/technician/dashboard")}/>
          <MenuItem icon={<Briefcase size={16}/>} label="Jobs" go={()=>navigate("/technician/jobs")}/>
          <MenuItem icon={<MapIcon size={16}/>} label="Live Map" go={()=>navigate("/technician/live-map")}/>
          <MenuItem icon={<DollarSign size={16}/>} label="Earnings" go={()=>navigate("/technician/earnings")}/>
        </div>
      </div>

      {/* MAIN */}
      <div className="flex-1 p-10">
        <div className="max-w-6xl mx-auto space-y-10">

          <motion.div
            initial={{opacity:0,y:-10}}
            animate={{opacity:1,y:0}}
            className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border"
          >

            <div className="flex justify-between flex-wrap gap-6">

              <div>
                <h1 className="text-4xl font-bold text-indigo-700">
                  {task.title}
                </h1>
                <p className="text-gray-600 mt-2 text-lg">
                  {task.description}
                </p>
              </div>

              <div className="bg-white shadow-xl rounded-2xl px-6 py-4 text-center min-w-[150px]">
                <p className="text-sm text-gray-500">Status</p>
                <p className="text-lg font-semibold mt-1 text-indigo-600">
                  {task.status}
                </p>
              </div>

            </div>

            <div className="flex gap-4 mt-6">

{task.status === "Quote Selected" && isMyTask && (
  <button
    onClick={handleAccept}
    className="bg-indigo-600 text-white px-6 py-3 rounded-2xl shadow hover:scale-105 transition">
    Accept Task
  </button>
)}

{task.status === "Accepted" && isMyTask && (
  <button
    onClick={handleStart}
    className="bg-yellow-500 text-white px-6 py-3 rounded-2xl shadow hover:scale-105 transition">
    Start Task
  </button>
)}

{(task.status === "Quote Selected" || task.status === "Accepted" || task.status === "In Progress") && isMyTask && (
  <>
    {task.status === "In Progress" && (
      <button
        onClick={handleComplete}
        className="bg-green-600 text-white px-6 py-3 rounded-2xl shadow hover:scale-105 transition">
        Complete Task
      </button>
    )}

    <button
      onClick={()=>navigate(`/technician/live-map/${task._id}`)}
      className="bg-blue-600 text-white px-6 py-3 rounded-2xl shadow hover:scale-105 transition">
      🚀 Navigate
    </button>
  </>
)}

</div>

          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">

            <div className="bg-white rounded-3xl shadow-xl p-8 space-y-6">
              <InfoRow icon={<MapPin/>} label="Location" value={task.location}/>
              <InfoRow icon={<AlertCircle/>} label="Urgency" value={task.urgency}/>
              <InfoRow icon={<Clock/>} label="Created At" value={formattedDate}/>
              <InfoRow icon={<IndianRupee/>} label="Reward" value={`₹${task.reward}`}/>
            </div>

            <div className="bg-white rounded-3xl shadow-xl p-8 space-y-6">
              <h3 className="text-lg font-semibold text-indigo-600">
                Customer Details
              </h3>

              <InfoRow icon={<User/>} label="Name" value={task.postedBy?.name || "N/A"}/>
              <InfoRow icon={<Phone/>} label="Phone" value={task.postedBy?.phone || "Not Available"}/>

              <div className="bg-indigo-50 p-4 rounded-xl text-sm text-gray-600">
                Please contact customer before arriving at location.
              </div>
            </div>

          </div>

          <div className="bg-white rounded-3xl shadow-xl p-8">
            <h2 className="text-xl font-semibold mb-6">
              Live Discussion
            </h2>
            {["Accepted","In Progress","Completed","Payment Released"].includes(task.status) ? (

  <ChatBox taskId={task._id}/>

) : (

  <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 p-4 rounded-xl">
    💬 Chat will be enabled after task acceptance
  </div>

)}
          </div>

        </div>
      </div>
    </div>
  );
}

function InfoRow({icon,label,value}){
  return(
    <div className="flex items-center gap-4 border-b pb-4">
      <div className="text-indigo-600">{icon}</div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}

function MenuItem({icon,label,go,active}){
  return(
    <div
      onClick={go}
      className={`flex items-center gap-3 cursor-pointer p-2 rounded-lg
      ${active?"bg-white/20":"hover:bg-white/10"}`}>
      {icon}
      {label}
    </div>
  );
}