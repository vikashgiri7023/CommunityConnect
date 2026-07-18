import { useEffect, useState, useRef } from "react";
import { Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "../../utils/axiosConfig";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { useMemo } from "react";


export default function UserTopNavbar(){
  const [isFocused, setIsFocused] = useState(false);

  const navigate = useNavigate();

  const [notifications,setNotifications] = useState([]);
  const [search,setSearch] = useState("");
const [filteredServices,setFilteredServices] = useState([]);
const [showLocationBox,setShowLocationBox] = useState(false);



  const [open,setOpen] = useState(false);
 
  const [showProfileModal,setShowProfileModal] = useState(false);
  const [editMode,setEditMode] = useState(false);

  const socketRef = useRef(null);
  const bellRef = useRef(null);
  const locationRef = useRef(null);
  const services = useMemo(() => [
  { name: "Electrician" },
  { name: "Plumber" },
  { name: "Repair" },
  { name: "Cleaning" },
  { name: "Vehicle" },
  { name: "Tech" },
  { name: "Outdoor" }
], []);


const updateUserLocation = (newLocation) => {
  const user =
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(sessionStorage.getItem("user"));

  if (!user || !user._id) {
    console.log("No user found");
    return;
  }

  const updatedUser = {
    ...user,
    location: newLocation
  };

  localStorage.setItem("user", JSON.stringify(updatedUser));
  sessionStorage.setItem("user", JSON.stringify(updatedUser));

  setUserData(updatedUser);
  setLocation(newLocation);
};




const getUserFromStorage = () => {
  return (
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(sessionStorage.getItem("user")) ||
    {}
  );
};

const [userData, setUserData] = useState(getUserFromStorage);
const [location, setLocation] = useState(() => {
  const user =
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(sessionStorage.getItem("user")) ||
    {};

  return user?.location || "";
});
useEffect(() => {
  const user =
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(sessionStorage.getItem("user")) ||
    {};

  if (user?.location) {
    setLocation(user.location);
  }
}, []);


const userId = userData?._id || userData?.id || null;

  const [formData,setFormData] = useState({
    name: userData?.name || "",
    phone: userData?.phone || "",
    profileImage: userData?.profileImage || "",
    address:{
      defaultAddress: userData?.address?.defaultAddress || "",
      city: userData?.address?.city || "",
      state: userData?.address?.state || "",
      pincode: userData?.address?.pincode || ""
    }
  });

  /* ⭐ HANDLE INPUT */
  const handleChange = (e)=>{
    const {name,value} = e.target;

    if(["defaultAddress","city","state","pincode"].includes(name)){
      setFormData(prev=>({
        ...prev,
        address:{...prev.address,[name]:value}
      }));
    }else{
      setFormData(prev=>({...prev,[name]:value}));
    }
  };
useEffect(()=>{
  const handleClick = (e)=>{
    if(bellRef.current && !bellRef.current.contains(e.target))
      setOpen(false);

    if(locationRef.current && !locationRef.current.contains(e.target))
      setShowLocationBox(false);
  };

  document.addEventListener("mousedown", handleClick);
  return ()=> document.removeEventListener("mousedown", handleClick);
},[]);
  /* ⭐ SAVE */
const handleSave = ()=>{
  const updatedUser = {...userData,...formData};

  localStorage.setItem("user",JSON.stringify(updatedUser));
  sessionStorage.setItem("user",JSON.stringify(updatedUser));

  toast.success("Profile Updated ✅");

  setEditMode(false);
  setShowProfileModal(false);
};

  /* ⭐ SOUND */
  const playSound = ()=>{
    const audio = new Audio("/notification.wav");
    audio.volume = 0.5;
    audio.play().catch(()=>{});
  };

  /* ⭐ TIME */
  const timeAgo = (date)=>{
    const diff = Math.floor((Date.now()-new Date(date))/1000);
    if(diff<60) return "Just now";
    if(diff<3600) return Math.floor(diff/60)+" min ago";
    if(diff<86400) return Math.floor(diff/3600)+" hr ago";
    return new Date(date).toLocaleDateString();
  };

  /* ⭐ FETCH */
  const fetchNotifications = async ()=>{
    try{
      const res = await axios.get("/notifications/user");
      setNotifications(res.data || []);
    }catch{}
  };

  useEffect(()=>{ fetchNotifications(); },[]);


  useEffect(()=>{
  if(search.trim()===""){
    setFilteredServices([]);
  }else{
    const filtered = services.filter(s =>
      s.name.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredServices(filtered);
  }
},[search, services]); // ✅ FIXED

  /* ⭐ SOCKET */
useEffect(() => {
  if (!socketRef.current) {
    socketRef.current = io("http://localhost:5000", {
      withCredentials: true
    });

    socketRef.current.on("connect", () => {
      console.log("✅ Connected:", socketRef.current.id);
    });

    socketRef.current.on("disconnect", (reason) => {
      console.log("❌ Disconnected:", reason);
    });

    socketRef.current.on("newNotification", (data) => {
      const receiverId = data?.userId?._id || data?.userId;

      if (receiverId?.toString() !== userId?.toString()) return;

      fetchNotifications();
      playSound();
      toast.success(data.title || "New Notification 🔔");
    });
  }

  return () => {
    if (socketRef.current) {
      socketRef.current.off("newNotification");
    }
  };

}, []);


/* ⭐ USER ONLINE EMIT */
useEffect(() => {
  if (socketRef.current && userId) {
    socketRef.current.emit("userOnline", userId);
  }
}, [userId]);

  /* ⭐ OUTSIDE CLICK */


  const openNotification = async(note)=>{
    try{ await axios.put(`/notifications/${note._id}/read`); }catch{}
    setOpen(false);
    if(note.relatedId) navigate(`/task/${note.relatedId}`);
  };

  const unread = notifications.filter(n=>!n.read).length;

  return(
    <>
  <div className="flex items-center gap-8 py-3">

    {/* 🔍 SEARCH BAR */}
{/* 🔍 ULTRA SAAS SEARCH BAR */}
<div className="flex items-center gap-4 flex-1">

  <div 
    onClick={(e)=>e.stopPropagation()}
    className="relative w-full"
  >

    <div
      className={`
        flex items-center gap-4 
        bg-white/90 backdrop-blur-xl
        px-6 py-2.5
        rounded-2xl 
        border border-white/40
        shadow-[0_15px_40px_rgba(0,0,0,0.12)]
        transition-all duration-300
        focus-within:ring-2 focus-within:ring-indigo-400

        ${isFocused ? "scale-[1.04] shadow-[0_25px_80px_rgba(0,0,0,0.25)]" : ""}
      `}
    >

      {/* 🔍 ICON */}
      <span className="text-gray-400 text-lg">🔍</span>

      {/* INPUT */}
      <input
        value={search}
        onChange={(e)=>setSearch(e.target.value)}
        onFocus={()=>setIsFocused(true)}
        onBlur={()=>setIsFocused(false)}
        onKeyDown={(e)=>{
          if(e.key==="Enter" && search.trim()){
            navigate(`/user/create-task/${search.toLowerCase()}`);
          }
        }}
        placeholder="Search services..."
        className="flex-1 bg-transparent outline-none text-base"
      />

      {/* LOCATION */}
      <div 
        onClick={()=>setShowLocationBox(!showLocationBox)}
        className="
          flex items-center gap-1
          text-sm bg-white/70 
          px-3 py-1.5 rounded-2xl 
          border border-gray-200
          shadow-sm hover:bg-white cursor-pointer
        "
      >
        📍 <span className="font-medium">
  {location || "Select Location"}
</span>
      </div>

    </div>

    {/* 🔽 DROPDOWN */}
    {filteredServices.length>0 && (
      <div className="absolute w-full mt-2 bg-white rounded-xl shadow-lg border z-50">
        {filteredServices.map((s,i)=>(
          <div
            key={i}
            onClick={()=>{
              setSearch(s.name);
              setFilteredServices([]);
              navigate(`/user/create-task/${s.name.toLowerCase()}`);
            }}
            className="px-4 py-2 hover:bg-indigo-50 cursor-pointer"
          >
            {s.name}
          </div>
        ))}
      </div>
    )}
 

    {/* LOCATION BOX */}
    {showLocationBox && (
  <div
    ref={locationRef}
    className="
      absolute right-0 mt-3 w-72 
      bg-white/80 backdrop-blur-2xl
      border border-white/40
      shadow-[0_20px_60px_rgba(0,0,0,0.15)]
      rounded-2xl p-4 z-50
      animate-in fade-in zoom-in-95
    "
  >

    {/* 🔍 SEARCH */}
<div className="flex items-center gap-2 bg-white/70 px-3 py-2 rounded-xl border mb-3">
  <span className="text-gray-400">🔍</span>

  <input
    placeholder="Search city or area..."
    className="flex-1 bg-transparent outline-none text-sm"
    onKeyDown={(e) => {
      if (e.key === "Enter") {
        const value = e.target.value.trim();
        if (!value) return;

        updateUserLocation(value);
        e.target.value = "";
        setShowLocationBox(false);
      }
    }}
  />
</div>

    {/* 📍 CURRENT LOCATION */}
    <div
  onClick={() => {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;

      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
        );
        const data = await res.json();

        const address =
          data?.address?.city ||
          data?.address?.town ||
          data?.address?.village ||
          data?.address?.state ||
          "Current Location";

        // ✅ USER BASED SAVE
        const userString = localStorage.getItem("user");
if (!userString) return;

const user = JSON.parse(userString);

        const updatedUser = {
          ...user,
          location: address
        };

        localStorage.setItem("user", JSON.stringify(updatedUser));
sessionStorage.setItem("user", JSON.stringify(updatedUser));
        updateUserLocation(address);

      } catch (err) {
        console.log(err);
        setLocation("Current Location");
      }

      setShowLocationBox(false);
    });
  }}
  className="
    flex items-center gap-2 
    px-3 py-2 mb-2 
    bg-indigo-50 text-indigo-600 
    rounded-xl cursor-pointer 
    hover:bg-indigo-100 transition
  "
>
  📍 Use current location
</div>

    {/* 🔥 DIVIDER */}
    <div className="border-t my-2"></div>

    {/* QUICK LOCATIONS */}
    <p className="text-xs text-gray-400 mb-2 px-1">Popular cities</p>

    {["Delhi", "Mumbai", "Kota", "Jaipur"].map((loc, i) => (
      <div
        key={i}
        onClick={() => {
  updateUserLocation(loc);
  setShowLocationBox(false);
}}
     
        className="
          flex items-center gap-2 
          px-3 py-2 rounded-xl 
          hover:bg-gray-100 cursor-pointer 
          transition
        "
      >
        <span className="text-gray-400">📍</span>
        <span className="text-sm font-medium">{loc}</span>
      </div>
    ))}

  </div>
)}

  </div>
</div>

    {/* 🔔 + PROFILE (UNCHANGED) */}
    <div className="flex items-center gap-6 ml-auto">

      {/* 🔔 BELL */}
      <div className="relative" ref={bellRef}>
        <Bell
          size={22}
          className="cursor-pointer hover:text-indigo-600"
          onClick={(e)=>{
            e.stopPropagation();
            setOpen(!open);
          }}
        />

        {unread>0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-1.5 rounded-full">
            {unread}
          </span>
        )}

        {open && (
          <div className="absolute right-0 mt-3 w-96 bg-white shadow-2xl rounded-2xl z-[9999]">
            <div className="p-4 border-b font-semibold flex justify-between">
              Notifications
              <span className="text-xs text-gray-400">{notifications.length}</span>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {notifications.length===0 ? (
                <p className="p-6 text-center text-gray-400">No notifications</p>
              ) : notifications.map(note=>(
                <div
                  key={note._id}
                  onClick={()=>openNotification(note)}
                  className="p-4 border-b cursor-pointer hover:bg-indigo-50"
                >
                  <p className="font-medium text-sm">{note.title}</p>
                  <p className="text-xs text-gray-600">{note.message}</p>
                  <p className="text-[10px] text-gray-400">
                    {timeAgo(note.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 👤 PROFILE */}
      <div
        onClick={()=>setShowProfileModal(true)}
        className="w-9 h-9 bg-purple-500 text-white rounded-full flex items-center justify-center cursor-pointer"
      >
        {userData?.name?.charAt(0)?.toUpperCase()}
      </div>

    </div>

  </div>

      {/* 🔥 PROFILE MODAL */}
      {showProfileModal && (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[99999]">

    <div className="w-[400px] max-h-[90vh] bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden flex flex-col">

      {/* HEADER */}
      <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-5 text-white text-center relative">

        <div className="relative w-fit mx-auto">

  <img
    src={formData.profileImage || "https://i.pravatar.cc/150"}
    className="w-20 h-20 rounded-full border-4 border-white object-cover shadow-lg"
  />

  {/* 🟢 ONLINE DOT */}
  <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full animate-pulse"></span>

</div>

        {editMode ? (
  <input
    name="name"
    value={formData.name}
    onChange={handleChange}
    className="mt-2 text-center bg-white/20 px-2 py-1 rounded w-full"
  />
) : (
  <h2 className="mt-2 text-lg font-semibold tracking-wide">
    {userData?.name}
  </h2>
)}

        <p className="text-xs opacity-90">{userData?.email}</p>

        {/* BADGE */}
        <span className="absolute top-3 right-3 text-xs bg-white/20 px-3 py-1 rounded-full">
          {userData?.role || "User"}
        </span>
      </div>

      {/* BODY */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">

        {/* PHONE */}
        <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl">
          <div>
            <p className="text-xs text-gray-400">📞 Phone</p>
            {editMode ? (
  <input
    name="phone"
    value={formData.phone}
    onChange={handleChange}
    className="w-full p-2 border rounded-lg mt-1"
  />
) : (
  <p className="font-medium">{userData?.phone || "Not added"}</p>
)}
          </div>
        </div>

        {/* ADDRESS */}
        <div className="bg-gray-50 p-3 rounded-xl space-y-1">
          <p className="text-xs text-gray-400">📍 Address</p>
          {editMode ? (
  <>
    <input name="defaultAddress" value={formData.address.defaultAddress} onChange={handleChange} className="w-full p-2 border rounded-lg"/>
    <input name="city" value={formData.address.city} onChange={handleChange} className="w-full p-2 border rounded-lg"/>
    <input name="state" value={formData.address.state} onChange={handleChange} className="w-full p-2 border rounded-lg"/>
    <input name="pincode" value={formData.address.pincode} onChange={handleChange} className="w-full p-2 border rounded-lg"/>
  </>
) : (
  <>
    <p className="font-medium">{userData?.address?.defaultAddress}</p>
    <p className="text-xs text-gray-600">
      {userData?.address?.city}, {userData?.address?.state}
    </p>
    <p className="text-xs text-gray-400">
      {userData?.address?.pincode}
    </p>
  </>
)}
        </div>

        {/* EXTRA DETAILS */}
        <div className="grid grid-cols-2 gap-3">

          <div className="bg-indigo-50 p-3 rounded-xl text-center">
            <p className="text-xs text-gray-500">Account Type</p>
            <p className="text-indigo-600 font-semibold">
              {userData?.role || "User"}
            </p>
          </div>

          <div className="bg-green-50 p-3 rounded-xl text-center">
            <p className="text-xs text-gray-500">Status</p>
            <p className="text-green-600 font-semibold">Active</p>
          </div>

        </div>

        {/* NEW PREMIUM SECTION */}
        <div className="bg-gray-50 p-3 rounded-xl space-y-2">

          <p className="text-xs text-gray-400">🧾 Account Info</p>

          <div className="flex justify-between text-xs">
            <span className="text-gray-500">User ID</span>
            <span className="font-medium">{userData?._id?.slice(-6)}</span>
          </div>

          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Joined</span>
            <span className="font-medium">
              {new Date(userData?.createdAt || Date.now()).toLocaleDateString()}
            </span>
          </div>

        </div>

        {/* SECURITY */}
        <div className="bg-yellow-50 p-3 rounded-xl text-xs">
          🔒 Your data is सुरक्षित and encrypted
        </div>

      </div>

      {/* FOOTER */}
     <div className="p-3 border-t flex gap-2">

  {/* ✅ Edit Button */}
  {!editMode && (
    <button
      onClick={()=>setEditMode(true)}
      className="flex-1 py-2 bg-gray-200 rounded-lg text-sm hover:bg-gray-300"
    >
      Edit Profile
    </button>
  )}

  {/* ✅ Save Button */}
  {editMode && (
    <button
      onClick={handleSave}
      className="flex-1 py-2 bg-green-500 text-white rounded-lg text-sm"
    >
      Save
    </button>
  )}

  {/* ✅ Close Button */}
  <button
    onClick={()=>setShowProfileModal(false)}
    className="flex-1 py-2 text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg text-sm"
  >
    Close
  </button>

</div>

    </div>
  </div>
)}
    </>
  );
}