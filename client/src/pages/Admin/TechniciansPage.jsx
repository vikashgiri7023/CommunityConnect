import { useEffect, useState } from "react";
import axios from "../../utils/axiosConfig";
import toast from "react-hot-toast";


import { Search, Trash2, Star, Eye } from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";


export default function UsersPage(){

const [users,setUsers]=useState([]);
const [search,setSearch]=useState("");
const [roleFilter,setRoleFilter]=useState("all");
const [selectedUser,setSelectedUser]=useState(null);


/* FETCH USERS */

useEffect(()=>{

fetchUsers();

},[]);

const fetchUsers=async()=>{

try{

const res=await axios.get("/admin/users");

setUsers(res.data?.users || []);

}catch{

toast.error("Failed to load users");

}

};


/* BLOCK */

const toggleBlock=async(user)=>{

try{

await axios.put(`/admin/users/${user._id}/block`,{

isBlocked:!user.isBlocked

});

toast.success(

user.isBlocked
?"User Unblocked"
:"User Blocked"

);

setUsers(prev=>

prev.map(u=>

u._id===user._id

?{...u,isBlocked:!u.isBlocked}

:u

)

);

if(selectedUser?._id===user._id){

setSelectedUser(prev=>({

...prev,

isBlocked:!prev.isBlocked

}));

}

}catch{

toast.error("Action Failed");

}

};


/* DELETE */

const deleteUser=async(id)=>{

try{

await axios.delete(`/admin/users/${id}`);

setUsers(prev=>

prev.filter(u=>u._id!==id)

);

toast.success("User deleted");

}catch{

toast.error("Delete Failed");

}

};


/* FILTER */

const filteredUsers=users.filter(user=>{

const matchSearch=

user.name?.toLowerCase()
.includes(search.toLowerCase());

if(!matchSearch) return false;

if(roleFilter==="all") return true;

if(roleFilter==="technician")
return user.role==="technician";

if(roleFilter==="admin")
return user.role==="admin";

if(roleFilter==="user")
return user.role==="user";

if(user.role==="technician"){

return user.skills?.includes(roleFilter);

}

return false;

});


return(



<div className="space-y-8">


{/* HEADER */}

<div className="flex justify-between mb-10">

<div>

<h1 className="text-3xl font-bold">

Technician Management 🚀

</h1>

<p className="text-gray-500">

Control & monitor service providers

</p>

</div>


<div className="flex gap-4">

<div className="relative">

<Search
size={18}
className="absolute left-3 top-3 text-gray-400"
/>

<input

placeholder="Search..."

className="pl-10 pr-4 py-2 rounded-xl border bg-white shadow"

onChange={(e)=>
setSearch(e.target.value)
}

/>

</div>


<select

className="px-4 py-2 rounded-xl border bg-white shadow"

onChange={(e)=>setRoleFilter(e.target.value)}

>

<option value="all">All</option>

<option value="technician">

Technicians

</option>

<option value="electrician">

Electrician

</option>

<option value="plumber">

Plumber

</option>

</select>

</div>

</div>



{/* TABLE */}

<div className="bg-white rounded-3xl shadow-xl overflow-hidden">

<div className="grid grid-cols-10 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 font-semibold text-sm">

<div>Name</div>

<div>Skill</div>

<div>Exp</div>

<div>Rating</div>

<div>Earnings</div>

<div>Jobs</div>

<div>Status</div>

<div>Top</div>

<div>View</div>

<div>Actions</div>

</div>


{filteredUsers.length===0 &&(

<div className="p-16 text-center text-gray-400">

No Users Found 🚀

</div>

)}


{filteredUsers.map(user=>{

const isTop=user.rating>=4.5;

return(

<div

key={user._id}

className="grid grid-cols-10 px-6 py-4 border-b hover:bg-blue-50 items-center text-sm"

>

<div>{user.name}</div>

<div>{user.skills?.[0]||"-"}</div>

<div>{user.experience||0} yrs</div>

<div className="flex gap-1">

<Star size={14}/>

{user.rating?.toFixed(1)||"0.0"}

</div>

<div>₹{user.totalEarnings||0}</div>

<div>{user.completedJobs||0}</div>

<div>

<span className={`px-2 py-1 rounded-full text-xs

${user.isBlocked

?"bg-red-100 text-red-600"

:"bg-green-100 text-green-600"

}`}>

{user.isBlocked?"Blocked":"Active"}

</span>

</div>


<div>

{isTop &&(

<span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs">

🏆 Top

</span>

)}

</div>


<div>

<button

onClick={()=>setSelectedUser(user)}

className="text-indigo-600"

>

<Eye size={18}/>

</button>

</div>



<div className="flex gap-3">

<button

onClick={()=>toggleBlock(user)}

className={`text-xs px-2 py-1 rounded

${user.isBlocked

?"bg-green-100 text-green-700"

:"bg-red-100 text-red-700"

}`}

>

{user.isBlocked?"Unblock":"Block"}

</button>


<button

onClick={()=>deleteUser(user._id)}

className="text-red-500"

>

<Trash2 size={16}/>

</button>

</div>

</div>

);

})}

</div>



{/* MODAL */}
{/* MODAL */}
{/* MODAL */}
<AnimatePresence>
{selectedUser && (

<motion.div
className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50"
initial={{ opacity: 0 }}
animate={{ opacity: 1 }}
exit={{ opacity: 0 }}
>

<motion.div
initial={{ y: 60, scale: .95 }}
animate={{ y: 0, scale: 1 }}
exit={{ y: 60 }}
transition={{ type:"spring", stiffness:120 }}
className="w-[780px] max-w-[95%] bg-white/80 backdrop-blur-xl rounded-2xl shadow-[0_15px_60px_rgba(0,0,0,0.25)] overflow-hidden border border-white/20"
>

{/* HEADER */}
<div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-6 py-6 text-white">

<div className="flex items-center gap-4">

<div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold">
{selectedUser.name?.[0]?.toUpperCase()}
</div>

<div>
<h2 className="text-xl font-semibold">{selectedUser.name}</h2>
<p className="text-sm opacity-80">{selectedUser.email}</p>

<div className="flex gap-2 mt-2">

<span className="px-2 py-0.5 text-[10px] bg-white/20 rounded-full">
{selectedUser.role}
</span>

<span className={`px-2 py-0.5 text-[10px] rounded-full
${selectedUser.isBlocked
? "bg-red-500/20 text-red-200"
: "bg-green-500/20 text-green-200"}`}>
{selectedUser.isBlocked ? "Blocked" : "Active"}
</span>

</div>

</div>

</div>
</div>

{/* BODY */}
<div className="p-6 space-y-6 max-h-[65vh] overflow-y-auto custom-scroll">

{/* BASIC INFO */}
<div className="bg-white/60 backdrop-blur border border-white/30 rounded-xl p-4 shadow-sm">

<h3 className="font-semibold text-sm mb-4 text-gray-700">
Basic Information
</h3>

<div className="grid grid-cols-2 gap-4 text-sm">

<Info label="Phone" value={selectedUser.phone} />
<Info label="Experience" value={`${selectedUser.experience || 0} yrs`} />
<Info label="Charge Type" value={selectedUser.chargeType} />
<Info 
label="Service Radius" 
value={
selectedUser.serviceRadius
? `${selectedUser.serviceRadius} km`
: null
}
/>
<Info label="Availability" value={selectedUser.availability} />

<div className="col-span-2">
<Info 
label="Address"
value={
selectedUser.address?.defaultAddress
? `${selectedUser.address.defaultAddress}, ${selectedUser.address.city}, ${selectedUser.address.state}`
: null
}
/>
</div>

</div>

</div>

{/* PERFORMANCE */}
<div>
<h3 className="font-semibold text-sm mb-4">Performance</h3>

<div className="grid grid-cols-3 gap-4">

<StatCard title="Rating" value={`⭐ ${selectedUser.rating?.toFixed(1) || "0.0"}`} color="yellow" />
<StatCard title="Jobs" value={selectedUser.completedJobs || 0} color="green" />
<StatCard title="Earnings" value={`₹${selectedUser.totalEarnings || 0}`} color="indigo" />

</div>

</div>

{/* VERIFICATION */}
<div>
<h3 className="font-semibold text-sm mb-4">Verification</h3>

<div className="grid grid-cols-2 gap-4 text-sm">

<Info label="ID Type" value={selectedUser.idType} />
<Info label="ID Number" value={selectedUser.idNumber} />

<div className="col-span-2">
<p className="text-gray-500 mb-2 text-xs">Documents</p>

<div className="flex gap-2 flex-wrap">
{selectedUser.documents?.length
? selectedUser.documents.map((doc,i)=>(
<img
key={i}
src={doc}
className="w-16 h-16 rounded-lg object-cover border hover:scale-105 transition"
/>
))
: <p className="text-gray-400 text-xs">No Documents</p>}
</div>

</div>

</div>

</div>

</div>

{/* FOOTER */}
<div className="flex justify-between items-center px-6 pb-6">

<button
onClick={() => toggleBlock(selectedUser)}
className={`px-4 py-2 rounded-lg text-sm font-medium transition
${selectedUser.isBlocked
? "bg-green-500 text-white hover:bg-green-600"
: "bg-red-500 text-white hover:bg-red-600"}`}
>
{selectedUser.isBlocked ? "Unblock" : "Block"}
</button>

<motion.button
whileHover={{scale:1.05}}
whileTap={{scale:0.95}}
onClick={() => setSelectedUser(null)}
className="px-4 py-2 text-sm bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg"
>
Close
</motion.button>

</div>

</motion.div>
</motion.div>

)}
</AnimatePresence>

</div>



);

}
function Info({ label, value }) {
  return (
    <div>
      <p className="text-gray-500">{label}</p>
      <p className="font-semibold">{value || "-"}</p>
    </div>
  );
}

function StatCard({ title, value, color }) {

  const styles = {
    yellow: "bg-yellow-50 border-yellow-200 text-yellow-700",
    green: "bg-green-50 border-green-200 text-green-700",
    indigo: "bg-indigo-50 border-indigo-200 text-indigo-700"
  };

  return (
    <div className={`p-6 rounded-xl border shadow-sm hover:shadow-lg transition ${styles[color]}`}>
      <p className="text-gray-500">{title}</p>
      <p className="font-bold text-xl">{value}</p>
    </div>
  );
}