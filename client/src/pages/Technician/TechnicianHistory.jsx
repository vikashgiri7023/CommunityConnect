import TechnicianSidebar from "../../components/TechnicianSidebar";
import { useEffect, useState } from "react";
import axios from "../../utils/axiosConfig";
import { MapPin } from "lucide-react";

export default function TechnicianHistory(){

const [history,setHistory]=useState([]);
const [selectedTask,setSelectedTask]=useState(null);

useEffect(()=>{
fetchHistory();
},[]);

const fetchHistory = async ()=>{
try{
const res = await axios.get("/tasks/technician/history");
setHistory(res.data || []);
}catch(e){
console.log(e);
}
};

const openTask = (task)=>{
setSelectedTask(task);
};

const closeTask = ()=>{
setSelectedTask(null);
};

return(

<div className="flex">

<TechnicianSidebar/>

<div className="flex-1 p-10 bg-gradient-to-br from-blue-200 via-indigo-100 to-blue-200 min-h-screen">

<h1 className="text-4xl font-bold mb-8">
📜 Task History
</h1>

{history.length === 0 && (
<p className="text-gray-400">No completed tasks yet</p>
)}

<div className="grid md:grid-cols-2 gap-6">

{history.map(task=>(

<div key={task._id}
className="bg-white/70 backdrop-blur-xl border border-white/40 
rounded-3xl shadow-xl p-6 hover:scale-[1.02] transition-all duration-300">

<h3 className="text-xl font-bold mb-1">{task.title}</h3>

<p className="text-sm text-gray-500 flex items-center gap-2">
<MapPin size={14}/> {task.location}
</p>

<div className="mt-3 flex justify-between items-center">

<span className={`text-sm font-semibold px-3 py-1 rounded-full
${task.status==="Completed"
? "bg-green-100 text-green-600"
: "bg-blue-100 text-blue-600"}`}>
{task.status}
</span>

<span className="text-xs text-gray-400">
{new Date(task.updatedAt).toLocaleString()}
</span>

</div>

<div className="flex justify-between items-center mt-5">

<p className="text-2xl font-bold text-green-600">
₹ {task.technicianEarning}
</p>

<button
onClick={()=>openTask(task)}
className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-5 py-2 rounded-xl shadow-md hover:scale-105 transition">
View
</button>

</div>

</div>

))}

</div>

</div>

{/* ================= MODAL ================= */}

{selectedTask && (

<div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50">

<div className="bg-white rounded-3xl p-8 w-[600px] shadow-2xl relative">

<button
onClick={closeTask}
className="absolute top-4 right-4 text-gray-500 text-xl">
✖
</button>

<h2 className="text-2xl font-bold mb-6">
{selectedTask.title}
</h2>

{/* TASK INFO */}
<div className="space-y-3 text-sm">

<p><b>📍 Location:</b> {selectedTask.location}</p>
<p><b>📅 Completed:</b> {new Date(selectedTask.updatedAt).toLocaleString()}</p>
<p><b>⚡ Status:</b> {selectedTask.status}</p>
<p><b>📝 Description:</b> {selectedTask.description || "N/A"}</p>

</div>

<hr className="my-4"/>

{/* PAYMENT */}
<div className="text-sm">
<h3 className="font-semibold mb-2">💰 Payment Details</h3>

<p>Amount Paid: ₹ {selectedTask.amountPaid}</p>
<p>Technician Earned: ₹ {selectedTask.technicianEarning}</p>
<p>Platform Fee: ₹ {selectedTask.platformCommission}</p>

</div>

<hr className="my-4"/>

{/* USER INFO */}
<div className="text-sm">
<h3 className="font-semibold mb-2">👤 User Info</h3>

<p>Name: {selectedTask.postedBy?.name || "N/A"}</p>
<p>User ID: {selectedTask.postedBy?._id || "N/A"}</p>

</div>

</div>

</div>

)}

</div>

);
}