import { useEffect,useState } from "react";
import axios from "../../utils/axiosConfig";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function UserTechnicianStatus(){

const [data,setData]=useState(null);
const navigate = useNavigate();

useEffect(()=>{
axios.get("/technician-request/my-status")
.then(res=>setData(res.data))
.catch(()=>{});
},[]);

if(!data) return null;

const step =
data.status==="NOT_APPLIED" ? 0 :
data.status==="Pending" ? 1 :
data.status==="Approved" ? 2 :
data.status==="Rejected" ? 2 : 0;

return(
<div className="p-8">

{/* floating background */}


<div className="w-full">
<motion.div
initial={{y:40,opacity:0}}
animate={{y:0,opacity:1}}
className="bg-white rounded-3xl shadow-2xl p-10">

{/* HEADER */}
<h2 className="text-3xl font-bold text-center mb-10">
Technician Application Tracker
</h2>

{/* TIMELINE */}
<div className="flex items-center justify-between mb-12">

{["Applied","Under Review","Final Status"].map((label,index)=>(
<div key={index} className="flex-1 text-center relative">

<div className={`
w-10 h-10 mx-auto rounded-full flex items-center justify-center font-bold
${step>=index+1
? "bg-indigo-600 text-white"
: "bg-gray-200 text-gray-500"}
`}>
{index+1}
</div>

<p className="text-xs mt-2 font-semibold">{label}</p>

{index<2 && (
<div className={`
absolute top-5 left-1/2 w-full h-1
${step>=index+2 ? "bg-indigo-600":"bg-gray-200"}
`}/>
)}

</div>
))}

</div>

{/* STATUS BANNER */}
{data.status==="Pending" && (
<div className="bg-yellow-100 border border-yellow-300
rounded-2xl p-6 flex items-center gap-4 animate-pulse">

<div className="text-3xl">⏳</div>

<div>
<h3 className="font-bold text-yellow-700">
Application Under Review
</h3>
<p className="text-sm text-yellow-600">
Admin is verifying your documents and profile.
</p>
</div>

</div>
)}

{data.status==="Approved" && (
<div className="bg-gradient-to-r from-green-500 to-emerald-500
text-white rounded-2xl p-6 flex justify-between items-center">

<div>
<h3 className="text-xl font-bold">
🎉 Congratulations! You are Approved
</h3>
<p className="text-sm opacity-90">
You can now start accepting service requests.
</p>
</div>

<button
onClick={()=>navigate("/technician/dashboard")}
className="bg-white text-green-600 px-6 py-2 rounded-xl font-semibold shadow">
Go to Dashboard
</button>

</div>
)}

{data.status==="Rejected" && (
<div className="bg-red-100 border border-red-300
rounded-2xl p-6">

<h3 className="text-red-700 font-bold text-lg mb-3">
❌ Application Rejected
</h3>

<p className="text-sm mb-2">
<span className="font-semibold">Reason:</span> {data.reason || "Not specified"}
</p>

<p className="text-sm mb-4">
<span className="font-semibold">Admin Comment:</span> {data.comment || "No comment"}
</p>

<button
onClick={()=>navigate("/user/apply-technician")}
className="bg-red-600 text-white px-6 py-2 rounded-xl shadow">
Apply Again
</button>

</div>
)}

{data.status==="NOT_APPLIED" && (
<div className="text-center">

<p className="text-gray-500 mb-4">
You have not applied for technician role yet.
</p>

<button
onClick={()=>navigate("/user/apply-technician")}
className="bg-indigo-600 text-white px-6 py-2 rounded-xl shadow">
Apply Now
</button>

</div>
)}

{/* DETAILS GRID */}
{data.status!=="NOT_APPLIED" && (
<div className="grid md:grid-cols-3 gap-6 mt-10">

<div className="bg-gray-50 p-5 rounded-2xl">
<p className="text-xs text-gray-400">Applied Date</p>
<p className="font-semibold">
{new Date(data.appliedAt).toLocaleDateString()}
</p>
</div>

<div className="bg-gray-50 p-5 rounded-2xl">
<p className="text-xs text-gray-400">Current Status</p>
<p className="font-semibold">{data.status}</p>
</div>

<div className="bg-gray-50 p-5 rounded-2xl">
<p className="text-xs text-gray-400">Review Progress</p>
<p className="font-semibold">
{data.status==="Pending" ? "In Review" : "Completed"}
</p>
</div>

</div>
)}

</motion.div>

</div>
</div>
);
}