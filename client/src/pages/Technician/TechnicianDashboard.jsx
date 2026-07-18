import TechnicianSidebar from "../../components/TechnicianSidebar";
import { useEffect,useState,useRef } from "react";
import axios from "../../utils/axiosConfig";
import { io } from "socket.io-client";
import toast from "react-hot-toast";

import {
Bell,
Settings,
LogOut,
Wallet,
TrendingUp,
Clock,
Star,
MapPin,
User,
Sparkles,
LayoutDashboard,
Briefcase,
DollarSign,
Map
} from "lucide-react";

import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function TechnicianDashboard(){
const locationIntervalRef = useRef(null);
const navigate=useNavigate();
const [user, setUser] = useState(() => {
  const localUser = localStorage.getItem("user");
  const sessionUser = sessionStorage.getItem("user");

  return JSON.parse(localUser || sessionUser || "{}");
});

const[stats,setStats]=useState(null);
const[today,setToday]=useState([]);
const[matching,setMatching]=useState([]);
const [settingsOpen, setSettingsOpen] = useState(false);
const[profile,setProfile]=useState(false);
const[notif,setNotif]=useState(false);
const [availability, setAvailability] = useState(user.availability === "available");
const [notifEnabled, setNotifEnabled] = useState(true);
const [darkMode, setDarkMode] = useState(false);
const [showPasswordModal, setShowPasswordModal] = useState(false);
const socketRef = useRef(null);
const [showAllMatching, setShowAllMatching] = useState(false);
const [editProfile, setEditProfile] = useState(false);
const [form, setForm] = useState({
  name: user.name || "",
  phone: user.phone || "",
  defaultAddress: user.address?.defaultAddress || "",
  city: user.address?.city || "",
  state: user.address?.state || "",
  pincode: user.address?.pincode || "",
  skills: user.skills?.join(",") || "",

  // 🔥 NEW FIELDS
  experience: user.experience || "",
  availability: user.availability || "available",
  chargeType: user.chargeType || "",
  serviceRadius: user.serviceRadius || "",
  idType: user.idType || "",
  idNumber: user.idNumber || "",
  documents: user.documents?.[0] || ""
});
useEffect(() => {
  setForm({
    name: user.name || "",
    phone: user.phone || "",
    defaultAddress: user.address?.defaultAddress || "",
    city: user.address?.city || "",
    state: user.address?.state || "",
    pincode: user.address?.pincode || "",
    skills: user.skills?.join(",") || "",

    experience: user.experience || "",
    availability: user.availability || "available",
    chargeType: user.chargeType || "",
    serviceRadius: user.serviceRadius || "",
    idType: user.idType || "",
    idNumber: user.idNumber || "",
    documents: user.documents?.[0] || ""
  });
}, [user]);

useEffect(()=>{ reload(); },[]);

/* ⭐ REALTIME SOCKET */
useEffect(()=>{

  if (!socketRef.current) {
    socketRef.current = io("http://localhost:5000");
  }

  socketRef.current.on("taskUpdated",()=>{
    reload();
  });

  return ()=>{
    socketRef.current.off("taskUpdated");
  };

},[]);
useEffect(()=>{
  const close = () => {
    setNotif(false);
    setSettingsOpen(false);   // 🔥 IMPORTANT FIX
  };

  window.addEventListener("click", close);

  return ()=> window.removeEventListener("click", close);
},[]);

/* ⭐ AUTO LIVE LOCATION TRACKING */
useEffect(()=>{

  if(!navigator.geolocation){
    console.log("GPS not supported");
    return;
  }

  locationIntervalRef.current = setInterval(()=>{

    navigator.geolocation.getCurrentPosition(
  async (pos)=>{

    try{

      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;

      // 🔥 SAFE VALIDATION
      if (
        typeof lat !== "number" ||
        typeof lng !== "number" ||
        isNaN(lat) ||
        isNaN(lng)
      ) return;

      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      if (!token) return;

      await axios.put("/technician/location",{
        liveLocation:{
          type:"Point",
          coordinates:[
            Number(lng),
            Number(lat)
          ]
        }
      });

      console.log("📍 Location Updated:",lat,lng);

    }catch(err){
      console.log("Location update failed");
    }

  },
  (err)=>{
    console.log("GPS permission denied");
  }
);

  }, 60000); // 1 min

  return ()=>{
    clearInterval(locationIntervalRef.current); // 🔥 CLEANUP
  };

},[]);

const reload = async () => {

  if (!user || user.role !== "technician") return;

  try{
    const dash = await axios.get("/technician/dashboard");
    const my = await axios.get("/tasks/my");
    const match = await axios.get("/tasks/matching");

    setStats(dash.data);
    setToday(my.data || []);
    setMatching(match.data || []);

    if (dash.data.user) {
      setUser(dash.data.user);
    }

  }catch(err){
    console.log("Reload error");
  }
};

  





const acceptTask=async(id)=>{ await axios.put(`/tasks/${id}/accept`); reload(); };
const startTask=async(id)=>{ await axios.put(`/tasks/${id}/start`); reload(); };
const completeTask=async(id)=>{ await axios.put(`/tasks/${id}/complete`); reload(); };
const logout = () => {
  localStorage.clear();
  sessionStorage.clear();
  window.location = "/";
};

return(

<div className="flex w-full bg-gradient-to-br from-blue-300 via-indigo-100 to-blue-200 min-h-screen">

<TechnicianSidebar/>





{/* MAIN CONTENT */}
<div className="flex-1 p-10 ml-2">

{/* HEADER */}
<div className="flex justify-between mb-10">

<div>
<h1 className="text-4xl font-bold">
Command Center 🚀
</h1>
<p className="text-gray-600">
CommunityConnect • Hyperlocal Service
</p>
</div>

<div
  className="flex gap-6 items-center"
  onClick={(e)=>e.stopPropagation()}
>

  {/* 🔔 NOTIFICATION */}
  <div className="relative">
    <Bell
      className="cursor-pointer"
      onClick={(e)=>{
        e.stopPropagation();
        setNotif(!notif);
      }}
    />

    {notif && (
      <div className="absolute right-0 mt-3 w-72 bg-white shadow-2xl rounded-2xl p-4 z-50">
        <h3 className="font-semibold mb-3">Notifications</h3>

        {matching.filter(m=>m.status==="Open").length === 0 ? (
          <p className="text-sm text-gray-500">No new notifications</p>
        ) : (
          matching
            .filter(m=>m.status==="Open")
            .map(m => (
              <div key={m._id} className="p-3 bg-gray-100 rounded-xl mb-2">
                <p className="text-sm font-medium">{m.title}</p>

                <button
                  onClick={() => {
                    navigate(`/technician/task/${m._id}`);
                    setNotif(false);
                  }}
                  className="text-xs text-indigo-600 mt-1"
                >
                  View Task
                </button>
              </div>
            ))
        )}
      </div>
    )}

    {/* BADGE */}
    {matching.filter(m=>m.status==="Open").length>0 && (
      <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs px-2 rounded-full">
        {matching.filter(m=>m.status==="Open").length}
      </span>
    )}
  </div>

  {/* ⚙️ SETTINGS */}
  <div className="relative">
    <Settings
      className="cursor-pointer"
      onClick={(e)=>{
        e.stopPropagation();
        setSettingsOpen(!settingsOpen);
      }}
    />

    {settingsOpen && (
      <motion.div
      onClick={(e)=>e.stopPropagation()} 
  initial={{ opacity: 0, y: -10, scale: 0.95 }}
  animate={{ opacity: 1, y: 0, scale: 1 }}
  className="absolute right-0 mt-3 w-80 bg-white/80 backdrop-blur-xl border border-white/30 shadow-[0_10px_40px_rgba(0,0,0,0.2)] rounded-3xl p-5 z-50"
>

  {/* HEADER */}
 <div className="flex justify-between items-center mb-4">
  <h3 className="font-semibold text-lg">Settings ⚙️</h3>

  {/* 🔥 THIS IS YOUR NEW CODE */}
  <span className={`text-xs px-2 py-1 rounded-full
    ${user.availability === "available"
      ? "bg-green-100 text-green-600"
      : "bg-gray-200 text-gray-600"}`}>
    {user.availability === "available" ? "Online" : "Offline"}
  </span>
</div>

  {/* PROFILE */}
  <div
    onClick={()=>setProfile(true)}
    className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-xl cursor-pointer transition"
  >
    👤 <span className="font-medium">Profile</span>
  </div>

  {/* AVAILABILITY */}
  <div className="flex justify-between items-center p-3 hover:bg-gray-100 rounded-xl">
    <div className="flex gap-2 items-center">
      🟢 <span>Availability</span>
    </div>

    <input
  type="checkbox"
  
  checked={user.availability === "available"}
  onChange={async()=>{
  const newStatus =
    user.availability === "available" ? "offline" : "available";

  try{
    await axios.put("/technician/availability", {
      availability: newStatus
    });

    // 🔥 UI FIX (MAIN)
    setUser(prev => ({
      ...prev,
      availability: newStatus
    }));

    toast.success("Availability Updated");
  }catch(err){
    console.log(err);
    toast.error("Failed");
  }
}}
/>
  </div>

  {/* NOTIFICATION */}
  <div className="flex justify-between items-center p-3 hover:bg-gray-100 rounded-xl">
    <div className="flex gap-2 items-center">
      🔔 <span>Notifications</span>
    </div>

    <input
  type="checkbox"
  checked={notifEnabled}
  onChange={()=>{
    setNotifEnabled(!notifEnabled);
    toast.success("Notification updated");
  }}
/>
  </div>

  {/* DARK MODE */}
  <div className="flex justify-between items-center p-3 hover:bg-gray-100 rounded-xl">
    <div className="flex gap-2 items-center">
      🌙 <span>Dark Mode</span>
    </div>

    <input
  type="checkbox"
  checked={darkMode}
  onChange={(e)=>{
    const val = e.target.checked;
    setDarkMode(val);

    if(val){
      document.body.classList.add("dark");
    }else{
      document.body.classList.remove("dark");
    }
  }}
/>
  </div>

  {/* PASSWORD */}
  <div
    onClick={()=>setShowPasswordModal(true)}
    className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-xl cursor-pointer"
  >
    🔐 Change Password
  </div>

  {/* DIVIDER */}
  <div className="border-t my-3"></div>

  {/* LOGOUT */}
  <div
    onClick={logout}
    className="flex items-center gap-3 p-3 hover:bg-red-100 text-red-600 rounded-xl cursor-pointer"
  >
    🚪 Logout
  </div>

</motion.div>
    )}
  </div>

  {/* PROFILE */}
  <img
    src={user.avatar||"https://i.pravatar.cc/40"}
    onClick={()=>setProfile(!profile)}
    className="w-10 h-10 rounded-full cursor-pointer"
  />

</div>

</div>

{/* SCORE CARDS */}
<div className="grid md:grid-cols-4 gap-6 mb-8">

<Card 
icon={<Wallet/>} 
title="Earnings"
value={`₹${stats?.totalEarnings||0}`}
type="earnings"
/>

<Card 
icon={<TrendingUp/>} 
title="Completion"
value={`${stats?.completionRate||0}%`}
type="completion"
/>

<Card 
icon={<Clock/>} 
title="Active"
value={stats?.inProgress||0}
type="active"
/>

<Card 
icon={<Star/>} 
title="Rating"
value={user.rating?.toFixed(1)||"0.0"}
type="rating"
/>

</div>

{/* QUICK ACTION BUTTONS */}
<div className="grid md:grid-cols-4 gap-6 mb-10">

<Quick title="🔥 Matching Jobs"
color="from-indigo-600 to-purple-600"
go={()=>navigate("/technician/jobs")} />

<Quick title="📌 My Tasks"
color="from-purple-600 to-pink-600"
go={()=>navigate("/technician/my-tasks-new")} />

<Quick title="🗺 Live Map"
color="from-blue-600 to-indigo-600"
go={()=>navigate("/technician/live-map")} />

<Quick title="💰 Earnings"
color="from-green-600 to-emerald-600"
go={()=>navigate("/technician/earnings")} />

</div>

{/* MAIN GRID */}
<div className="grid lg:grid-cols-3 gap-8">

{/* SMART MATCHING */}
<div className="bg-white rounded-3xl shadow-xl p-6">

  {/* HEADER */}
  <h3 className="flex items-center gap-2 font-semibold mb-4">
    <Sparkles size={18}/> Smart Matching
  </h3>

  {/* TASK LIST */}
  {(showAllMatching
  ? [...matching].sort((a,b)=> new Date(b.createdAt) - new Date(a.createdAt))
  : [...matching].sort((a,b)=> new Date(b.createdAt) - new Date(a.createdAt)).slice(0,4)
).map(m=>(
      
      <div 
        key={m._id}
        className="bg-gradient-to-r from-indigo-50 to-indigo-100 p-4 rounded-2xl mb-4 hover:shadow-md transition-all"
      >

        {/* TITLE */}
        <h4 className="font-semibold text-sm">
          {m.title}
        </h4>

        {/* STATUS */}
        <p className="text-xs text-gray-500 mt-1">
          Status : {m.status}
        </p>

        {/* ACTION BUTTONS */}
        <div className="flex gap-2 mt-3 flex-wrap">

          {/* ACCEPT */}
          {m.status==="Quote Selected" && m.assignedTo===user._id &&(
            <button 
              onClick={()=>acceptTask(m._id)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded-lg text-xs transition"
            >
              Accept
            </button>
          )}

          {/* START */}
          {m.status==="Accepted" &&(
            <button 
              onClick={()=>startTask(m._id)}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-lg text-xs transition"
            >
              Start
            </button>
          )}

          {/* COMPLETE */}
          {m.status==="In Progress" &&(
            <button 
              onClick={()=>completeTask(m._id)}
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-xs transition"
            >
              Complete
            </button>
          )}

          {/* VIEW */}
          <button 
            onClick={()=>navigate(`/technician/task/${m._id}`)}
            className="bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded-lg text-xs transition"
          >
            View
          </button>

        </div>

      </div>
  ))}

  {/* VIEW ALL BUTTON */}
  <div className="flex justify-end mt-2">
  <button
    onClick={()=>setShowAllMatching(!showAllMatching)}
    className="text-xs bg-indigo-100 text-indigo-600 px-3 py-1 rounded-full hover:bg-indigo-200 transition"
  >
    {showAllMatching ? "Show Less ↑" : "View All →"}
  </button>
</div>

</div>

{/* MY TASKS */}
<div className="bg-white rounded-3xl shadow-xl p-6">
<h3 className="font-semibold mb-4">My Active Tasks</h3>

{today.slice(0,4).map(t=>(
<div key={t._id}
className="bg-purple-50 p-4 rounded-2xl mb-4">

<h4 className="font-semibold text-sm">
{t.title}
</h4>

<p className="text-xs text-gray-500">
Status : {t.status}
</p>

<div className="flex gap-2 mt-2">

{t.status==="accepted"&&(
<button onClick={()=>startTask(t._id)}
className="bg-yellow-500 text-white px-3 py-1 rounded-lg text-xs">
Start
</button>
)}

{t.status==="in_progress"&&(
<button onClick={()=>completeTask(t._id)}
className="bg-green-600 text-white px-3 py-1 rounded-lg text-xs">
Complete
</button>
)}

<button onClick={()=>navigate(`/technician/task/${t._id}`)}
className="bg-gray-200 px-3 py-1 rounded-lg text-xs">
View
</button>

</div>

</div>
))}

</div>

{/* TODAY */}
<div className="bg-white rounded-3xl shadow-xl p-6">
  
<h3 className="text-xl font-semibold mb-4">
Today's Schedule
</h3>

{today.slice(0,4).map(t=>(
<motion.div whileHover={{y:-4}}
key={t._id}
className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-xl mb-3">

<h4 className="font-medium">{t.title}</h4>

<p className="flex gap-2 text-sm">
<MapPin size={14}/> {t.location}
</p>

<div className="flex justify-between mt-2">

<span className="bg-indigo-600 text-white px-2 py-1 text-xs rounded">
Today
</span>

<span className="font-semibold text-indigo-600">
₹{t.reward}
</span>

</div>

</motion.div>
))}

</div>
{showPasswordModal && (
  <div
    onClick={()=>setShowPasswordModal(false)}
    className="fixed inset-0 bg-black/50 flex justify-center items-center z-50"
  >

    <div
      onClick={(e)=>e.stopPropagation()}
      className="bg-white p-6 rounded-2xl w-[350px] shadow-xl"
    >

      <h2 className="text-lg font-semibold mb-4">
        Change Password 🔐
      </h2>

      <input
        type="password"
        placeholder="Old Password"
        className="w-full border p-2 rounded mb-3"
      />

      <input
        type="password"
        placeholder="New Password"
        className="w-full border p-2 rounded mb-3"
      />

      <input
        type="password"
        placeholder="Confirm Password"
        className="w-full border p-2 rounded mb-4"
      />

      <div className="flex justify-between">

        <button
          onClick={()=>setShowPasswordModal(false)}
          className="px-4 py-2 bg-gray-200 rounded"
        >
          Cancel
        </button>

        <button
          onClick={()=>{
            toast.success("Password Updated");
            setShowPasswordModal(false);
          }}
          className="px-4 py-2 bg-indigo-600 text-white rounded"
        >
          Update
        </button>

      </div>

    </div>

  </div>
)}
{profile && (
  <div
    onClick={() => setProfile(false)}
    className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50"
  >
    <motion.div
      onClick={(e) => e.stopPropagation()}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="bg-white p-6 rounded-3xl w-[400px] shadow-2xl"
    >

      {/* HEADER */}
      <div className="flex flex-col items-center mb-4">
        <img
          src={user.avatar || "https://i.pravatar.cc/100"}
          className="w-20 h-20 rounded-full mb-2 border-4 border-indigo-500"
        />

        <h2 className="text-xl font-bold">{user.name || "Technician"}</h2>

        <p className="text-sm text-gray-500">{user.email}</p>
      </div>

      {/* INFO GRID */}
      <div className="grid grid-cols-2 gap-6 text-sm">

        <div className="bg-gray-100 p-3 rounded-xl">
          <p className="text-gray-500">📞 Phone</p>
          <p className="font-semibold">{user.phone || "-"}</p>
        </div>

        <div className="bg-gray-100 p-3 rounded-xl">
          <p className="text-gray-500">⭐ Rating</p>
          <p className="font-semibold">{user.rating || "0.0"}</p>
        </div>

        <div className="bg-gray-100 p-3 rounded-xl">
          <p className="text-gray-500">🛠 Skills</p>
          <p className="font-semibold">{user.skills || "Not set"}</p>
        </div>

        <div className="bg-gray-100 p-3 rounded-xl">
          <p className="text-gray-500">📍 Location</p>
          <p className="font-semibold">
  {user.address?.defaultAddress
    ? `${user.address.defaultAddress}, ${user.address.city}, ${user.address.state} - ${user.address.pincode}`
    : "Not set"}
</p>
        </div>

        <div className="bg-gray-100 p-3 rounded-xl col-span-2">
          <p className="text-gray-500">🟢 Status</p>
          <p className="font-semibold text-green-600">
            {user.availability || "offline"}
          </p>
        </div>

      </div>

      {/* BUTTON */}
      <div className="mt-6 flex gap-3">

  <button
    onClick={() => setEditProfile(true)}
    className="w-1/2 bg-gray-200 py-2 rounded-xl"
  >
    Edit Profile
  </button>

  <button
    onClick={() => setProfile(false)}
    className="w-1/2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2 rounded-xl"
  >
    Close
  </button>

</div>

    </motion.div>
  </div>
  
)}
{editProfile && (
  <div
    onClick={() => setEditProfile(false)}
    className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="w-[620px] max-h-[90vh] overflow-y-auto rounded-3xl 
      bg-white shadow-2xl p-8"
    >

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">✏️ Edit Profile</h2>

        <button
          onClick={()=>setEditProfile(false)}
          className="text-gray-400 hover:text-black text-xl"
        >
          ✕
        </button>
      </div>

      <div className="space-y-8">

        {/* WORK */}
        <Section title="Work Details">
          <div className="grid grid-cols-2 gap-6">
            <Input label="Experience (yrs)" value={form.experience} onChange={e=>setForm({...form,experience:e.target.value})}/>

            <Select
              value={form.availability}
              onChange={e=>setForm({...form,availability:e.target.value})}
              options={["available","busy","offline"]}
            />
          </div>

          <div className="grid grid-cols-2 gap-6 mt-4">
            <Select
              value={form.chargeType}
              onChange={e=>setForm({...form,chargeType:e.target.value})}
              options={["hourly","fixed"]}
            />

            <Input 
  label="Service Radius (km)" 
  value={form.serviceRadius} 
  onChange={e=>setForm({...form,serviceRadius:e.target.value})}
/>
          </div>
        </Section>

        {/* VERIFICATION */}
        <Section title="Verification">
          <div className="grid grid-cols-2 gap-6">
            <Input label="ID Type" value={form.idType} onChange={e=>setForm({...form,idType:e.target.value})}/>
            <Input label="ID Number" value={form.idNumber} onChange={e=>setForm({...form,idNumber:e.target.value})}/>
          </div>

          <div className="mt-4">
            <Input label="Document URL" value={form.documents} onChange={e=>setForm({...form,documents:e.target.value})}/>
          </div>
        </Section>

        {/* PERSONAL */}
        <Section title="Personal Info">
          <Input label="Full Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
          <Input label="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/>
          <Input label="Address" value={form.defaultAddress} onChange={e=>setForm({...form,defaultAddress:e.target.value})}/>

          <div className="grid grid-cols-2 gap-6 mt-4">
            <Input label="City" value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/>
            <Input label="State" value={form.state} onChange={e=>setForm({...form,state:e.target.value})}/>
          </div>

          <div className="mt-4">
            <Input label="Pincode" value={form.pincode} onChange={e=>setForm({...form,pincode:e.target.value})}/>
          </div>

          <div className="mt-4">
            <Input label="Skills (comma separated)" value={form.skills} onChange={e=>setForm({...form,skills:e.target.value})}/>
          </div>
        </Section>

      </div>

      {/* BUTTONS */}
      <div className="flex gap-4 mt-8">
        <button
          onClick={()=>setEditProfile(false)}
          className="w-1/2 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 font-medium"
        >
          Cancel
        </button>

        <button
          onClick={async()=>{
  try{

    console.log("STEP 1");

    await axios.put("/user/profile",{
      name: form.name,
      phone: form.phone || undefined
    });

    console.log("STEP 2");

    await axios.put("/user/address",{
      defaultAddress: form.defaultAddress || "",
      city: form.city || "",
      state: form.state || "",
      pincode: form.pincode || ""
    });

    console.log("STEP 3");

    await axios.put("/user/technician-profile",{
      skills: (form.skills || "")
        .split(",")
        .map(s => s.trim())
        .filter(Boolean),

      experience: Number(form.experience) || 0,
      availability: form.availability || "available",
      chargeType: form.chargeType || "",
      serviceRadius: Number(form.serviceRadius) || 0,
      idType: form.idType || "",
      idNumber: form.idNumber || "",
      documents: form.documents ? [form.documents] : []
    });

    console.log("DONE");

    toast.success("Updated 🚀");
    setEditProfile(false);
    reload();

  }catch(err){
    console.log("ERROR 👉", err.response?.data);
    toast.error("Failed");
  }
}}
          className="w-1/2 py-3 rounded-xl text-white font-medium
          bg-gradient-to-r from-indigo-600 to-purple-600 hover:scale-[1.02] transition"
        >
          Save Changes
        </button>
      </div>

    </div>
  </div>
)}

</div>

</div>

</div>
);
}
function Input({ label, value, onChange }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm text-gray-500">{label}</label>

      <input
        value={value || ""}
        onChange={onChange}
        className="px-4 py-3 rounded-xl border border-gray-300 
        focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 
        outline-none transition"
      />
    </div>
  );
}
function Select({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className="px-4 py-3 rounded-xl border border-gray-300 
      focus:ring-2 focus:ring-indigo-500 outline-none"
    >
      {options.map((opt)=>(
        <option key={opt} value={opt}>
          {opt.charAt(0).toUpperCase()+opt.slice(1)}
        </option>
      ))}
    </select>
  );
}
// function MenuItem({icon,label,go,active}){
// return(
// <div onClick={go}
// className={`flex items-center gap-3 cursor-pointer p-2 rounded-lg
// ${active?"bg-white/20":"hover:bg-white/10"}`}>
// {icon}
// {label}
// </div>
// );
// }

function Card({icon,title,value,type}){

const styles={
earnings:"bg-gradient-to-br from-blue-100 to-blue-300",
completion:"bg-gradient-to-br from-purple-100 to-purple-300",
active:"bg-gradient-to-br from-orange-100 to-orange-300",
rating:"bg-gradient-to-br from-green-100 to-green-300"
};

return(
<motion.div whileHover={{y:-6,scale:1.03}}
className={`${styles[type]} shadow-xl rounded-2xl p-6`}>
  
<div className="flex justify-between">
<div className="bg-white/60 text-indigo-600 p-2 rounded-xl">
{icon}
</div>

<p className="text-gray-700 font-medium">{title}</p>
</div>

<h3 className="text-2xl font-bold mt-4">
{value}
</h3>

</motion.div>
);
}

function Quick({title,go,color}){
return(
<motion.div whileHover={{scale:1.05}}
onClick={go}
className={`cursor-pointer bg-gradient-to-r ${color}
text-white rounded-2xl p-8 shadow-xl`}>
{title}
</motion.div>
);
}
function Section({ title, children }) {
  return (
    <div className="bg-gray-50 p-6 rounded-2xl shadow-sm border">
      <h3 className="text-lg font-semibold mb-4 text-indigo-600">
        {title}
      </h3>
      {children}
    </div>
  );
}