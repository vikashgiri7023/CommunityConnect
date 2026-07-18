import DashboardLayout from "../../components/Admin/DashboardLayout";
import { motion } from "framer-motion";
import {
  Mail,
  ShieldCheck,
  User,
  Phone,
  MapPin
} from "lucide-react";

export default function AdminProfile() {

  const admin =
    JSON.parse(localStorage.getItem("user")) || {};

  return (
    <DashboardLayout>

      <div className="max-w-6xl mx-auto py-10 space-y-10">

        {/* ⭐ PROFILE HERO */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-indigo-600 to-purple-600
          text-white p-10 rounded-3xl shadow-2xl flex
          items-center gap-6"
        >

          <div className="w-24 h-24 rounded-full bg-white/20
          flex items-center justify-center text-4xl font-bold">
            {admin?.name?.charAt(0) || "A"}
          </div>

          <div>
            <h2 className="text-3xl font-bold">
              {admin?.name || "Admin"}
            </h2>
            <p className="opacity-90">{admin?.email}</p>

            <span className="mt-2 inline-block bg-white/20
            px-3 py-1 rounded-full text-sm">
              Super Admin
            </span>
          </div>

        </motion.div>

        {/* ⭐ PROFILE DETAILS */}
        <div className="grid md:grid-cols-2 gap-8">

          {/* LEFT INFO */}
          <div className="bg-white p-8 rounded-3xl shadow-xl space-y-6">

            <h3 className="text-xl font-bold">
              Personal Information
            </h3>

            <Info icon={<User />} label="Name" value={admin?.name} />
            <Info icon={<Mail />} label="Email" value={admin?.email} />
            <Info icon={<Phone />} label="Phone" value={admin?.phone || "Not Provided"} />
            <Info icon={<MapPin />} label="Location" value={admin?.location || "Not Provided"} />

          </div>

          {/* RIGHT STATS */}
          <div className="space-y-6">

            <Card title="Platform Role" value="Super Admin" />

            <Card title="Account Status" value="Active" color="green" />

            <Card title="Permissions" value="Full Access" color="purple" />

            <Card title="Last Login" value="Today" />

          </div>

        </div>

        {/* ⭐ SECURITY */}
        <div className="bg-white p-8 rounded-3xl shadow-xl space-y-6">

          <h3 className="text-xl font-bold flex items-center gap-2">
            <ShieldCheck /> Security Settings
          </h3>

          <div className="flex justify-between items-center
          border p-4 rounded-xl">

            <div>
              <p className="font-semibold">Change Password</p>
              <p className="text-gray-500 text-sm">
                Feature coming soon
              </p>
            </div>

            <button className="bg-gray-300 text-gray-700
            px-5 py-2 rounded-xl cursor-not-allowed">
              Disabled
            </button>

          </div>

        </div>

      </div>

    </DashboardLayout>
  );
}

/* ⭐ INFO ROW */
function Info({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 border p-3 rounded-xl">
      {icon}
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="font-semibold">{value}</p>
      </div>
    </div>
  );
}

/* ⭐ CARD */
function Card({ title, value, color }) {

  const colors = {
    green: "text-green-600",
    purple: "text-purple-600"
  };

  return (
    <div className="bg-white p-6 rounded-3xl shadow-xl">
      <p className="text-gray-500 text-sm">{title}</p>
      <p className={`text-xl font-bold ${colors[color] || ""}`}>
        {value}
      </p>
    </div>
  );
}