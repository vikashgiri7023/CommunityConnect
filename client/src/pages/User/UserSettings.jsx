import { useEffect, useState } from "react";
import axios from "../../utils/axiosConfig";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

export default function UserSettings() {

  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [user, setUser] = useState(null);

  const [profile, setProfile] = useState({
    name: "",
    phone: "",
    bio: "",
    profileImage: "",
  });

  const [address, setAddress] = useState({
    defaultAddress: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [notifications, setNotifications] = useState({
    taskUpdates: true,
    promotions: false,
    sms: true,
  });

  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get("/user/profile");
      setUser(res.data.user);

      setProfile({
        name: res.data.user.name || "",
        phone: res.data.user.phone || "",
        bio: res.data.user.bio || "",
        profileImage: res.data.user.profileImage || "",
      });

      setAddress(res.data.user.address || {});
      setNotifications(res.data.user.notifications || {});
    } catch {
      toast.error("Failed to load profile");
    }
  };

  const updateProfile = async () => {
    setLoading(true);
    try {
      await axios.put("/user/profile", profile);
      toast.success("Profile updated");
    } catch {
      toast.error("Failed");
    }
    setLoading(false);
  };

  const updateAddress = async () => {
    try {
      await axios.put("/user/address", address);
      toast.success("Address updated");
    } catch {
      toast.error("Failed");
    }
  };

  const updateNotifications = async () => {
    try {
      await axios.put("/user/notifications", notifications);
      toast.success("Preferences updated");
    } catch {
      toast.error("Failed");
    }
  };

  const changePassword = async () => {
    setPasswordLoading(true);
    try {
      await axios.put("/user/change-password", passwordData);
      toast.success("Password changed");
      setPasswordData({ oldPassword: "", newPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
    setPasswordLoading(false);
  };

  const deleteAccount = async () => {
  if (!window.confirm("⚠️ Are you sure you want to delete your account?")) return;

  try {
    const res = await axios.delete("/user/delete");

    toast.success(res.data.message || "Account deleted");

    /* ✅ CLEAR EVERYTHING */
    localStorage.clear();
    sessionStorage.clear();

    /* ✅ REDIRECT TO GOODBYE PAGE */
    setTimeout(() => {
      window.location.href = "/account-deleted";
    }, 1500);

  } catch (err) {
    console.log(err);
    toast.error(err.response?.data?.message || "Delete failed");
  }
};

  if (!user) return <div className="p-10">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto py-12 px-6 space-y-10">

      <h1 className="text-4xl font-bold text-indigo-700">
        Account Settings ⚙️
      </h1>

      {/* PROFILE CARD */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white shadow-2xl rounded-3xl p-6 flex items-center gap-6"
      >
        <div className="relative">
          <img
            src={profile.profileImage || "https://i.pravatar.cc/150"}
            className="w-20 h-20 rounded-full object-cover border-4 border-indigo-500"
          />
          <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></span>
        </div>

        <div>
          <h2 className="text-xl font-semibold">{profile.name}</h2>
          <p className="text-gray-500 text-sm">{user.email}</p>
        </div>
      </motion.div>

      {/* GRID */}
      <div className="grid md:grid-cols-2 gap-8">

        {/* PROFILE */}
        <Section title="Profile Info">
          <Input label="Name" value={profile.name}
            onChange={(e)=>setProfile({...profile,name:e.target.value})}/>

          <Input label="Phone" value={profile.phone}
            onChange={(e)=>setProfile({...profile,phone:e.target.value})}/>

          <Textarea label="Bio" value={profile.bio}
            onChange={(e)=>setProfile({...profile,bio:e.target.value})}/>

          <SaveBtn onClick={updateProfile} loading={loading}/>
        </Section>

        {/* ADDRESS */}
        <Section title="Address">
          <Input label="Address" value={address.defaultAddress || ""}
            onChange={(e)=>setAddress({...address,defaultAddress:e.target.value})}/>

          <Input label="City" value={address.city || ""}
            onChange={(e)=>setAddress({...address,city:e.target.value})}/>

          <Input label="State" value={address.state || ""}
            onChange={(e)=>setAddress({...address,state:e.target.value})}/>

          <Input label="Pincode" value={address.pincode || ""}
            onChange={(e)=>setAddress({...address,pincode:e.target.value})}/>

          <SaveBtn onClick={updateAddress}/>
        </Section>

        {/* NOTIFICATIONS */}
        <Section title="Notifications">
          <Toggle label="Task Updates"
            checked={notifications.taskUpdates}
            onChange={()=>setNotifications({...notifications,taskUpdates:!notifications.taskUpdates})}/>

          <Toggle label="Promotions"
            checked={notifications.promotions}
            onChange={()=>setNotifications({...notifications,promotions:!notifications.promotions})}/>

          <Toggle label="SMS Alerts"
            checked={notifications.sms}
            onChange={()=>setNotifications({...notifications,sms:!notifications.sms})}/>

          <SaveBtn onClick={updateNotifications}/>
        </Section>

        {/* SECURITY */}
        <Section title="Security">
          <Input type="password" label="Old Password"
            value={passwordData.oldPassword}
            onChange={(e)=>setPasswordData({...passwordData,oldPassword:e.target.value})}/>

          <Input type="password" label="New Password"
            value={passwordData.newPassword}
            onChange={(e)=>setPasswordData({...passwordData,newPassword:e.target.value})}/>

          <SaveBtn onClick={changePassword} loading={passwordLoading}/>
        </Section>

      </div>

      {/* DANGER */}
      <div className="bg-red-50 p-6 rounded-2xl text-center">
        <button onClick={deleteAccount}
          className="bg-red-600 text-white px-6 py-3 rounded-xl shadow hover:scale-105 transition">
          Delete Account
        </button>
      </div>

    </div>
  );
}

/* COMPONENTS */

function Section({title,children}) {
  return (
    <motion.div
      initial={{opacity:0,y:30}}
      animate={{opacity:1,y:0}}
      className="bg-white rounded-2xl shadow-xl p-6 space-y-4"
    >
      <h2 className="font-semibold text-lg text-indigo-600">{title}</h2>
      {children}
    </motion.div>
  );
}

function Input({label,...props}) {
  return (
    <div>
      <label className="text-sm text-gray-500">{label}</label>
      <input {...props}
        className="w-full mt-1 p-3 border rounded-xl focus:ring-2 focus:ring-indigo-400"/>
    </div>
  );
}

function Textarea({label,...props}) {
  return (
    <div>
      <label className="text-sm text-gray-500">{label}</label>
      <textarea {...props}
        className="w-full mt-1 p-3 border rounded-xl focus:ring-2 focus:ring-indigo-400"/>
    </div>
  );
}

function Toggle({label,checked,onChange}) {
  return (
    <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
      <span>{label}</span>
      <div onClick={onChange}
        className={`w-12 h-6 rounded-full p-1 cursor-pointer ${checked?"bg-indigo-600":"bg-gray-300"}`}>
        <div className={`w-4 h-4 bg-white rounded-full ${checked?"translate-x-6":""} transition`}/>
      </div>
    </div>
  );
}

function SaveBtn({onClick,loading}) {
  return (
    <button onClick={onClick}
      className="w-full py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl">
      {loading ? "Saving..." : "Save Changes"}
    </button>
  );
}