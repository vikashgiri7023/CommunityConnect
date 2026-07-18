import { useEffect, useState } from "react";
import axios from "../../utils/axiosConfig";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Eye,
  Trash2,
  UserX,
  Users,
  Wallet,
  Activity,
} from "lucide-react";
const formatDate = (date) => {
  if(!date) return "-";
  return new Date(date).toLocaleDateString("en-IN");
};

export default function AdminCustomersPage() {

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("/admin/customers")
      setUsers(res.data.users || []);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );
  const [blockModal,setBlockModal] = useState(false);
const [blockReason,setBlockReason] = useState("");
const [customReason,setCustomReason] = useState("");

  const totalUsers = users.length;
  const activeUsers = users.filter(u => !u.isBlocked).length;
  const blockedUsers = users.filter(u => u.isBlocked).length;
  const totalSpend = users.reduce((sum, u) => sum + (u.totalSpent || 0), 0);
 const handleBlockUser = async () => {

  const reason =
  blockReason && customReason
    ? `${blockReason} - ${customReason}`
    : blockReason || customReason;

  if(!reason){
    alert("Please enter or select reason");
    return;
  }

  await axios.put(`/admin/block-user/${selectedUser._id}`, {
    reason
  });

  setBlockModal(false);
  setSelectedUser(null);
  setBlockReason("");
  setCustomReason("");

  fetchUsers();
};

  return (
    <div className="space-y-8">

      {/* HEADER */}
      <div>
        <h1 className="text-4xl font-bold">Customers</h1>
        <p className="text-gray-500">Manage all platform users</p>
      </div>

      {/* STATS */}
      <div className="grid md:grid-cols-4 gap-6">

        <StatCard icon={<Users />} title="Total Users" value={totalUsers} />
        <StatCard icon={<Activity />} title="Active" value={activeUsers} />
        <StatCard icon={<UserX />} title="Blocked" value={blockedUsers} />
        <StatCard icon={<Wallet />} title="Total Spend" value={`₹${totalSpend}`} />

      </div>

      {/* SEARCH */}
      <div className="relative w-96">
        <Search className="absolute top-3 left-3 text-gray-400" />
        <input
          className="pl-10 pr-4 py-3 rounded-xl border w-full"
          placeholder="Search customers..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden">

        <table className="w-full">

          <thead className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
            <tr>
              <th className="p-4 text-left">Name</th>
              <th>Email</th>
              <th>Tasks</th>
              <th>Spent</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {filtered.map(user => (
              <motion.tr
                key={user._id}
                whileHover={{ scale: 1.01 }}
                className="border-b"
              >
                <td className="p-4 font-semibold">{user.name}</td>
                <td>{user.email}</td>
                <td>{user.tasksCount || 0}</td>
                <td className="text-green-600 font-bold">
                  ₹{user.totalSpent || 0}
                </td>
                <td>
                  <span className={`px-3 py-1 rounded-full text-xs
${user.isBlocked ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"}`}>
                    {user.isBlocked ? "Blocked" : "Active"}
                  </span>
                </td>

                <td className="flex gap-3 p-4">
                  <button onClick={() => setSelectedUser(user)}>
                    <Eye className="text-blue-500 hover:scale-125 transition" />
                  </button>
                  <button>
                    <UserX className="text-yellow-500 hover:scale-125 transition" />
                  </button>
                  <button>
                    <Trash2 className="text-red-500 hover:scale-125 transition" />
                  </button>
                </td>

              </motion.tr>
            ))}

          </tbody>
        </table>

      </div>

      {/* MODAL */}
      {/* MODAL */}
<AnimatePresence>
{selectedUser && (

<motion.div
className="fixed inset-0 bg-black/70 backdrop-blur-lg z-[9999] flex items-center justify-center p-4"
initial={{opacity:0}}
animate={{opacity:1}}
exit={{opacity:0}}
>

<motion.div
className="w-[1100px] max-w-[98%] h-[85vh]
bg-white/10 backdrop-blur-2xl border border-white/20
rounded-[30px] shadow-[0_30px_100px_rgba(0,0,0,0.4)]
flex overflow-hidden"
initial={{scale:.9,opacity:0}}
animate={{scale:1,opacity:1}}
exit={{scale:.9,opacity:0}}
>

{/* LEFT PANEL (PROFILE) */}
<div className="w-[35%] bg-gradient-to-b from-indigo-600 via-purple-600 to-pink-500 text-white p-6 flex flex-col justify-between">

<div>
<div className="flex flex-col items-center text-center">

<div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center text-4xl font-bold mb-4">
{selectedUser.name?.charAt(0)}
</div>

<h2 className="text-xl font-bold">{selectedUser.name}</h2>
<p className="text-white/70 text-sm">{selectedUser.email}</p>

<span className={`mt-3 px-3 py-1 text-xs rounded-full
${selectedUser.isBlocked ? "bg-red-300 text-red-900" : "bg-green-300 text-green-900"}`}>
{selectedUser.isBlocked ? "Blocked" : "Active"}
</span>

</div>

{/* INFO */}
<div className="mt-8 space-y-4 text-sm">

<ProfileRow label="Phone" value={selectedUser.phone} />
<ProfileRow label="Email" value={selectedUser.email} />

<ProfileRow 
  label="Address" 
  value={
    selectedUser.address?.defaultAddress
      ? `${selectedUser.address.defaultAddress}\n${selectedUser.address.city}, ${selectedUser.address.state} - ${selectedUser.address.pincode}`
      : "Not Provided"
  }
/>

<ProfileRow label="City" value={selectedUser.address?.city || "—"} />
<ProfileRow label="State" value={selectedUser.address?.state || "—"} />
<ProfileRow label="Pincode" value={selectedUser.address?.pincode || "—"} />

<ProfileRow label="Joined" value={formatDate(selectedUser.createdAt)} />
<ProfileRow 
  label="Status" 
  value={selectedUser.isBlocked ? "Blocked" : "Active"} 
/>

</div>
</div>

{/* ACTION */}
<button
onClick={() => {
  setBlockModal(true);
}}
className="mt-6 py-2 bg-white/20 rounded-xl hover:bg-white/30 transition"
>
🚫 Block User
</button>

</div>

{/* RIGHT PANEL (DASHBOARD) */}
<div className="flex-1 p-6 space-y-6 overflow-y-auto bg-white/80 backdrop-blur-xl">

{/* HEADER */}
<div className="flex justify-between items-center">
<h3 className="text-xl font-bold text-gray-800">
User Analytics
</h3>

<button
onClick={()=>setSelectedUser(null)}
className="px-4 py-1 bg-gray-200 rounded-lg hover:bg-gray-300"
>
Close
</button>
</div>

{/* STATS GRID */}
<div className="grid grid-cols-2 md:grid-cols-4 gap-4">

<GlassStat title="Created Tasks" value={selectedUser.createdTasks || 0}/>
<GlassStat title="Completed" value={selectedUser.completedTasks ?? 0}/>
<GlassStat title="Pending" value={selectedUser.pendingTasks ?? 0}/>
<GlassStat title="Cancelled" value={selectedUser.cancelledTasks ?? 0}/>

</div>

{/* FINANCE CARD */}
<div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500
text-white p-6 rounded-2xl shadow-xl flex justify-between items-center">

<div>
<p className="text-sm opacity-80">Total Spend</p>
<p className="text-3xl font-bold">₹{selectedUser.totalSpent || 0}</p>
</div>

<Wallet size={42} className="opacity-80"/>

</div>

{/* EXTRA SECTION (PREMIUM TOUCH) */}
<div className="grid md:grid-cols-2 gap-4">

<div className="bg-white rounded-xl p-4 shadow border">
<p className="text-sm text-gray-500">Engagement</p>
<p className="text-lg font-bold mt-2">
{selectedUser.tasksCount > 5 ? "High" : "Low"}
</p>
</div>

<div className="bg-white rounded-xl p-4 shadow border">
<p className="text-sm text-gray-500">User Type</p>
<p className="text-lg font-bold mt-2">
{selectedUser.totalSpent > 1000 ? "Premium" : "Normal"}
</p>
</div>

</div>

</div>

</motion.div>
</motion.div>

)}
</AnimatePresence>
<AnimatePresence>
{blockModal && (

<motion.div
className="fixed inset-0 bg-black/30 z-[99999] flex items-center justify-center p-4"
initial={{opacity:0}}
animate={{opacity:1}}
exit={{opacity:0}}
>

<motion.div
className="w-[440px] bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.15)]
border border-gray-200 overflow-hidden"
initial={{y:40,opacity:0}}
animate={{y:0,opacity:1}}
exit={{y:40,opacity:0}}
>

{/* TOP STRIP (DANGER BAR) */}
<div className="h-1.5 bg-gradient-to-r from-red-500 to-pink-500"></div>

{/* CONTENT */}
<div className="p-6 space-y-5">

{/* HEADER */}
<div className="flex items-start gap-4">

<div className="w-12 h-12 flex items-center justify-center rounded-xl bg-red-100 text-red-600 text-xl">
🚫
</div>

<div>
<h2 className="text-lg font-semibold text-gray-900">
Block {selectedUser?.name}
</h2>

<p className="text-sm text-gray-500 mt-1">
They will lose access to the platform immediately.
</p>
</div>

</div>

{/* DIVIDER */}
<div className="border-t"></div>

{/* REASON */}
<div className="space-y-2">
<label className="text-sm font-medium text-gray-700">
Reason
</label>

<select
className="w-full px-3 py-2.5 rounded-lg border border-gray-300
focus:ring-2 focus:ring-red-400 outline-none text-sm"
value={blockReason}
onChange={(e)=>setBlockReason(e.target.value)}
>
<option value="">Select a reason</option>
<option value="Spam">Spam Activity</option>
<option value="Abusive Behavior">Abusive Behavior</option>
<option value="Fake Account">Fake Account</option>
<option value="Violation">Policy Violation</option>
<option value="Other">Other</option>
</select>
</div>

{/* NOTE */}
<div className="space-y-2">
<label className="text-sm font-medium text-gray-700">
Additional note (optional)
</label>

<textarea
rows={3}
placeholder="Add more details..."
className="w-full px-3 py-2.5 rounded-lg border border-gray-300
focus:ring-2 focus:ring-red-400 outline-none resize-none text-sm"
value={customReason}
onChange={(e)=>setCustomReason(e.target.value)}
/>
</div>

{/* WARNING */}
<div className="flex gap-2 items-start bg-red-50 border border-red-200 p-3 rounded-lg text-sm text-red-600">
<span>⚠️</span>
<span>
This action is sensitive. Make sure you have a valid reason before proceeding.
</span>
</div>

</div>

{/* FOOTER */}
<div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 border-t">

<button
onClick={()=>setBlockModal(false)}
className="px-4 py-2 text-sm font-medium rounded-lg border border-gray-300
hover:bg-gray-100 transition"
>
Cancel
</button>

<button
onClick={handleBlockUser}
disabled={!blockReason && !customReason}
className="px-4 py-2 text-sm font-semibold rounded-lg text-white
bg-red-500 hover:bg-red-600 transition
disabled:opacity-40 disabled:cursor-not-allowed"
>
Confirm Block
</button>

</div>

</motion.div>
</motion.div>

)}
</AnimatePresence>

    </div>
    
  );
 
}

/* ⭐ STAT CARD */
// function MiniInfo({label,value}){
// return(
// <div className="bg-white/70 backdrop-blur p-4 rounded-xl border text-center shadow-sm">
// <p className="text-xs text-gray-400">{label}</p>
// <p className="font-semibold text-gray-800">{value || "—"}</p>
// </div>
// );
// }

// function SmallStat({title,value}){
// return(
// <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500
// text-white p-4 rounded-xl text-center shadow">
// <p className="text-xs opacity-80">{title}</p>
// <p className="font-bold text-lg">{value}</p>
// </div>
// );
// }


function StatCard({title,value}){
return(
<div className="relative overflow-hidden
bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500
text-white p-6 rounded-2xl shadow-lg hover:scale-105 transition">

<div className="absolute right-[-20px] top-[-20px]
w-24 h-24 bg-white/10 rounded-full"></div>

<p className="text-white/80 text-sm">{title}</p>
<p className="font-bold text-2xl mt-2">{value}</p>

</div>
);
}
function ProfileRow({label,value}){
return(
<div className="flex justify-between gap-4 border-b border-white/20 pb-2">
<span className="text-white/70">{label} :</span>

<span className="font-semibold whitespace-pre-line text-right max-w-[65%] break-words">
{value || "—"}
</span>

</div>
);
}

function GlassStat({title,value}){
return(
<div className="bg-white/70 backdrop-blur border rounded-xl p-4 shadow text-center hover:scale-105 transition">
<p className="text-xs text-gray-500">{title}</p>
<p className="text-lg font-bold text-gray-800">{value}</p>
</div>
);
}