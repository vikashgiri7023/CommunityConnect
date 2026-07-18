import { useEffect, useState } from "react";
import axios from "../../utils/axiosConfig";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

import {
  Shield,
  Bell,
  Settings as SettingsIcon,
  Save,
  Server,
  AlertTriangle,
  Zap,
} from "lucide-react";



export default function SettingsPage() {

  const [settings,setSettings] = useState(null);
  const [loading,setLoading] = useState(false);
  const [dirty,setDirty] = useState(false);

  useEffect(()=>{
    fetchSettings();
  },[]);

  const fetchSettings = async ()=>{
    try{
      const res = await axios.get("/admin/settings");
      setSettings(res.data);
    }catch{
      toast.error("Failed to load");
    }
  };

  const handleChange = (e)=>{
    const {name,type,checked,value} = e.target;

    setSettings(prev=>({
      ...prev,
      [name]: type==="checkbox" ? checked : Number(value)
    }));

    setDirty(true);
  };

  const save = async ()=>{
    setLoading(true);
    try{
      await axios.put("/admin/settings",settings);
      toast.success("Settings Saved 🚀");
      setDirty(false);
    }catch{
      toast.error("Update Failed");
    }
    setLoading(false);
  };

  if(!settings){
  return (
    <div className="p-10">Loading...</div>
  );
}

  return (

  <div className="space-y-8">

        {/* HEADER */}
        <div>
          <h1 className="text-4xl font-bold">Platform Settings</h1>
          <p className="text-gray-500 mt-1">
            Configure system behaviour and platform rules.
          </p>
        </div>

        {/* METRIC CARDS */}
        <div className="grid md:grid-cols-3 gap-6">

          <MetricCard title="System Status" value="Online" icon={<Server/>} color="green"/>
          <MetricCard title="API Health" value="Stable" icon={<Zap/>} color="blue"/>
          <MetricCard title="Security Layer" value="Protected" icon={<Shield/>} color="purple"/>

        </div>

        {/* SETTINGS GRID */}
        <div className="grid lg:grid-cols-3 gap-8">

          <Section title="System Rules" icon={<SettingsIcon/>}>
            <Input label="Auto Close Days" name="autoCloseDays" value={settings.autoCloseDays} onChange={handleChange}/>
            <Input label="Max Tasks Per User" name="maxTasksPerUser" value={settings.maxTasksPerUser} onChange={handleChange}/>
            <Toggle label="Enable Reviews" name="enableReviews" checked={settings.enableReviews} onChange={handleChange}/>
          </Section>

          <Section title="Notifications" icon={<Bell/>}>
            <Toggle label="Email Alerts" name="emailAlerts" checked={settings.emailAlerts} onChange={handleChange}/>
            <Toggle label="System Alerts" name="systemAlerts" checked={settings.systemAlerts} onChange={handleChange}/>
            <Toggle label="Push Notifications" name="pushNotifications" checked={settings.pushNotifications} onChange={handleChange}/>
          </Section>

          <Section title="Security" icon={<Shield/>}>
            <Toggle label="Maintenance Mode" name="maintenanceMode" checked={settings.maintenanceMode} onChange={handleChange}/>
            <Toggle label="Require Technician Verification" name="requireTechnicianVerification" checked={settings.requireTechnicianVerification} onChange={handleChange}/>
          </Section>

        </div>

        {/* DANGER */}
        <div className="border border-red-300 bg-red-50 p-6 rounded-xl flex justify-between items-center">
          <div className="flex items-center gap-3 text-red-600">
            <AlertTriangle/>
            <span>Reset Platform Data</span>
          </div>
          <button className="bg-red-600 text-white px-6 py-2 rounded-lg">
            Reset
          </button>
        </div>

        {/* FLOAT SAVE */}
        {dirty && (
          <motion.button
            initial={{y:100}}
            animate={{y:0}}
            onClick={save}
            className="fixed bottom-6 right-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-4 rounded-xl shadow-2xl flex items-center gap-2"
          >
            <Save/> {loading?"Saving...":"Save Changes"}
          </motion.button>
        )}

      </div>

    
  );
}

/* ===== COMPONENTS ===== */

function Section({title,icon,children}){
  return(
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-7 space-y-6">
      <div className="flex items-center gap-3 font-semibold text-lg">
        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
          {icon}
        </div>
        {title}
      </div>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
}

function Input({label,name,value,onChange}){
  return(
    <div>
      <label className="text-sm text-gray-500">{label}</label>
      <input
        type="number"
        name={name}
        value={value}
        onChange={onChange}
        className="w-full border mt-1 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500"
      />
    </div>
  );
}

/* ⭐ REAL SaaS TOGGLE */
function Toggle({label,name,checked,onChange}){
  return(
    <div className="flex items-center justify-between border rounded-xl px-4 py-3">

      <span className="font-medium">{label}</span>

      <button
        type="button"
        onClick={()=>onChange({
          target:{ name, type:"checkbox", checked:!checked }
        })}
        className={`w-14 h-7 flex items-center rounded-full p-1 transition
        ${checked ? "bg-gradient-to-r from-indigo-600 to-purple-600" : "bg-gray-300"}`}
      >
        <div className={`bg-white w-5 h-5 rounded-full shadow transform transition
          ${checked ? "translate-x-7" : ""}`}/>
      </button>

    </div>
  );
}

function MetricCard({title,value,icon,color}){
  const colors={
    green:"text-green-600 bg-green-50",
    blue:"text-blue-600 bg-blue-50",
    purple:"text-purple-600 bg-purple-50"
  };

  return(
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex justify-between items-center">
      <div>
        <p className="text-gray-500 text-sm">{title}</p>
        <p className="text-xl font-bold mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-xl ${colors[color]}`}>
        {icon}
      </div>
    </div>
  );
}