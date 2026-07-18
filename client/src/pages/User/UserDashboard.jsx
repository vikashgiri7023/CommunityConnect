import { useEffect, useState } from "react";
import axios from "../../utils/axiosConfig";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import UserTopNavbar from "../../components/User/UserTopNavbar"; // ✅ ADD THIS
import {
  Zap,
  Droplets,
  Wrench,
  Sparkles,
  Car,
  Laptop,
  TreePine,
  Star
} from "lucide-react";

export default function UserDashboard() {
  const navigate = useNavigate();
  const [techStatus, setTechStatus] = useState(null);
  


const [user, setUser] = useState(() => {
  return (
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(sessionStorage.getItem("user")) ||
    {}
  );
});
useEffect(() => {
  setUser(
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(sessionStorage.getItem("user")) ||
    {}
  );
}, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning ☀️";
    if (hour < 17) return "Good Afternoon 🌤️";
    if (hour < 21) return "Good Evening 🌆";
    return "Good Night 🌙";
  };
  useEffect(() => {
  axios.get("/technician-request/my-status")
    .then(res => {
      setTechStatus(res.data);
    })
    .catch(() => {});
}, []);

  const services = [
    {
      name: "Electrician",
      rating: 4.7,
      users: "12k",
      icon: <Zap size={20} />,
      img: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789"
    },
    {
      name: "Plumber",
      rating: 4.6,
      users: "9k",
      icon: <Droplets size={20} />,
      img: "https://images.unsplash.com/photo-1600566752355-35792bedcfea"
    },
    {
      name: "Repair",
      rating: 4.5,
      users: "7k",
      icon: <Wrench size={20} />,
      img: "https://images.unsplash.com/photo-1581578731548-c64695cc6952"
    },
    {
      name: "Cleaning",
      rating: 4.8,
      users: "15k",
      icon: <Sparkles size={20} />,
      img: "https://images.unsplash.com/photo-1527515637462-cff94eecc1ac"
    },
    {
      name: "Vehicle",
      rating: 4.4,
      users: "5k",
      icon: <Car size={20} />,
      img: "https://images.unsplash.com/photo-1503376780353-7e6692767b70"
    },
    {
      name: "Tech",
      rating: 4.6,
      users: "8k",
      icon: <Laptop size={20} />,
      img: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8"
    },
    {
      name: "Outdoor",
      rating: 4.3,
      users: "3k",
      icon: <TreePine size={20} />,
      img: "https://images.unsplash.com/photo-1590005354167-6da97870c757"
    }
  ];

  




  
return (
  <div className="w-full max-w-[1400px] mx-auto space-y-10">

    {/* HEADER */}
    <div className="flex items-center justify-between mb-10 gap-6">

  {/* LEFT SIDE */}
  <div>
    <h1 className="text-4xl font-extrabold text-gray-800 tracking-tight">
      Command Center 🚀
    </h1>
    <p className="text-sm text-gray-500 mt-1">
      CommunityConnect • Hyperlocal Service
    </p>
  </div>

  {/* RIGHT SIDE */}
  <div className="w-[450px]">
    <UserTopNavbar />
  </div>

</div>

    {/* HERO */}
    <div className="relative overflow-hidden rounded-2xl
    bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-400
    text-white p-7 shadow-lg">

      <p className="text-white/80 text-base">
        {getGreeting()}, {user?.name || "User"} 👋
      </p>

      <h1 className="text-4xl font-bold mt-1">
        Find Trusted Technicians Near You
      </h1>

      <p className="mt-2 text-white/80 max-w-xl text-sm">
        Book verified professionals instantly, track progress,
        secure escrow payments and rate after completion.
      </p>

      <div className="flex gap-8 mt-5">
        <div>
          <p className="text-2xl font-bold">120+</p>
          <p className="text-white/70 text-xs">Active Technicians</p>
        </div>

        <div>
          <p className="text-2xl font-bold">540+</p>
          <p className="text-white/70 text-xs">Jobs Completed</p>
        </div>

        <div>
          <p className="text-2xl font-bold">4.9★</p>
          <p className="text-white/70 text-xs">User Rating</p>
        </div>
      </div>
    </div>


     

      {/* PREMIUM BOXES */}
      <div className="grid md:grid-cols-3 gap-5">

        <div onClick={() => navigate("/user/my-tasks")}
          className="cursor-pointer bg-gradient-to-br
          from-blue-400 to-indigo-400 text-white
          rounded-2xl p-5 shadow-md hover:scale-105 transition">
          <h3 className="text-lg font-semibold">My Tasks</h3>
          <p className="opacity-80 mt-1 text-sm">
            Track progress & payments
          </p>
          <div className="mt-3 text-2xl">📋</div>
        </div>

        <div onClick={() => navigate("/user/create-task/general")}
          className="cursor-pointer bg-gradient-to-br
          from-purple-400 to-pink-400 text-white
          rounded-2xl p-5 shadow-md hover:scale-105 transition">
          <h3 className="text-lg font-semibold">General Services</h3>
          <p className="opacity-80 mt-1 text-sm">
            Post task & get service
          </p>
          <div className="mt-3 text-2xl">🛠️</div>
        </div>

        <div onClick={() => navigate("/user/settings")}
          className="cursor-pointer bg-gradient-to-br
          from-emerald-400 to-teal-400 text-white
          rounded-2xl p-5 shadow-md hover:scale-105 transition">
          <h3 className="text-lg font-semibold">Account Settings</h3>
          <p className="opacity-80 mt-1 text-sm">
            Profile & preferences
          </p>
          <div className="mt-3 text-2xl">⚙️</div>
        </div>

      </div>

      {/* SERVICES */}
      <div>
        <h2 className="text-2xl font-semibold mb-6">Explore Services</h2>

        <div className="grid md:grid-cols-3 gap-8">
          {services.map((s, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -6, scale: 1.02 }}
              onClick={() =>
                navigate(`/user/create-task/${s.name.toLowerCase()}`)
              }
              className="cursor-pointer rounded-2xl overflow-hidden shadow-lg bg-white hover:shadow-2xl transition-all duration-300"
            >
              <img
                src={s.img}
                alt={s.name}
                className="h-36 w-full object-cover"
              />

              <div className="p-4">
                <div className="bg-indigo-100 text-indigo-600 w-fit p-2 rounded-lg mb-2">
                  {s.icon}
                </div>

                <h3 className="font-semibold text-base">{s.name}</h3>

                {/* ⭐ Rating UI */}
                <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                  <Star size={16} className="text-yellow-500 fill-yellow-400" />
                  <span className="font-medium">{s.rating}</span>
                  <span className="text-gray-400">({s.users} users)</span>
                </div>

              </div>
            </motion.div>
          ))}
        </div>
      </div>

    </div>
    
  );
}