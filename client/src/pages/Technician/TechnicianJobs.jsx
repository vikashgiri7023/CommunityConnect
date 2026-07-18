import TechnicianSidebar from "../../components/TechnicianSidebar";
import {useEffect,useState,useMemo} from "react";
import axios from "../../utils/axiosConfig";
import {useNavigate} from "react-router-dom";
import { io } from "socket.io-client";
import toast from "react-hot-toast";

import {
Search,
MapPin,
Zap,
IndianRupee,
Star,
Filter,

} from "lucide-react";

import {motion} from "framer-motion";

export default function TechnicianJobs(){

const[tasks,setTasks]=useState([]);
const[search,setSearch]=useState("");
const[sort,setSort]=useState("");

/* ⭐ NEW QUOTE STATES */
const [quotePrice,setQuotePrice] = useState({});
const [quoteMsg,setQuoteMsg] = useState({});
const [sending,setSending] = useState({});

const userData =
JSON.parse(localStorage.getItem("user")) ||
JSON.parse(sessionStorage.getItem("user")) ||
{}

const userId = userData._id || userData.id || null

const navigate=useNavigate();

useEffect(()=>{

 fetchMatching()

 const socket = io("http://localhost:5000")

 socket.on("taskUpdated",()=>{
   fetchMatching()
})

 return ()=>socket.disconnect()

},[]);

const fetchMatching = async () => {
  try {

    const match = await axios.get("/tasks/matching",{
headers:{
"Cache-Control":"no-cache"
}
})

    setTasks(match.data)

  } catch {
    toast.error("Failed to load jobs")
  }
}

const acceptTask=async(id)=>{
await axios.put(`/tasks/${id}/accept`);
fetchMatching();
};

/* ⭐ SEND QUOTE */
const sendQuote = async(id)=>{
try{

if(!quotePrice[id] || quotePrice[id] <= 0){
toast.error("Enter valid price");
return;
}

/* ⭐ INSTANT UI LOCK (MAIN FIX) */
setSending(prev=>({...prev,[id]:true}));

/* ⭐ Optimistic update */
setTasks(prev =>
prev.map(t =>
t._id === id
? {
...t,
quotes:[
...(t.quotes || []),
{
technician:userId,
price:quotePrice[id],
message:quoteMsg[id],
status:"Pending"
}
]
}
: t
)
);

await axios.post(`/tasks/${id}/quote`,{
price:quotePrice[id],
message:quoteMsg[id]
});

toast.success("Quote Sent ✅");

/* ⭐ clear form */
setQuotePrice(prev=>({...prev,[id]:""}));
setQuoteMsg(prev=>({...prev,[id]:""}));

}catch(err){

toast.error(err.response?.data?.message || "Error sending quote");

/* ⭐ rollback optimistic */
fetchMatching();

}
finally{
setSending(prev=>({...prev,[id]:false}));
}
};

const filtered=useMemo(()=>{
let list=[...tasks];

if(search){
list=list.filter(t=>
t.title.toLowerCase().includes(search.toLowerCase()) ||
t.location.toLowerCase().includes(search.toLowerCase())
);
}

if(sort==="reward") list.sort((a,b)=>b.reward-a.reward);
if(sort==="match") list.sort((a,b)=>(b.matchScore||0)-(a.matchScore||0));

return list;
},[tasks,search,sort]);

const totalJobs=tasks.length;
const avgReward=tasks.reduce((a,b)=>a+(b.reward||0),0)/(tasks.length||1);
const highMatch=tasks.filter(t=>(t.matchScore||0)>70).length;

return(

<div className="flex min-h-screen bg-gradient-to-br from-blue-200 via-indigo-100 to-blue-200">

<TechnicianSidebar/>   {/* ✅ FIX */}

<div className="flex-1 p-10">

<div className="flex-1 p-10">

<h2 className="text-4xl font-bold mb-8">
🔥 Smart Matching Jobs
</h2>

<div className="grid md:grid-cols-4 gap-6 mb-8">

<Stat title="Total Jobs" value={totalJobs} icon={<Zap/>}/>
<Stat title="High Match" value={highMatch} icon={<Star/>}/>
<Stat title="Avg Reward" value={`₹${avgReward.toFixed(0)}`} icon={<IndianRupee/>}/>
<Stat title="Nearby" value={totalJobs} icon={<MapPin/>}/>

</div>
</div>

<div className="flex gap-4 mb-8">

<div className="flex items-center bg-white shadow-lg rounded-xl px-4 flex-1">
<Search size={18}/>
<input
placeholder="Search job or location"
className="p-3 w-full outline-none"
value={search}
onChange={(e)=>setSearch(e.target.value)}
/>
</div>

<div className="bg-white shadow-lg rounded-xl px-3 flex items-center gap-2">
<Filter size={18}/>
<select
onChange={(e)=>setSort(e.target.value)}
className="p-3 outline-none">
<option value="">Sort</option>
<option value="reward">High Reward</option>
<option value="match">Best Match</option>
</select>
</div>

</div>

<div className="grid lg:grid-cols-4 gap-8">

<div className="lg:col-span-3">

{filtered.length===0&&(<p>No matching tasks</p>)}
{filtered.map(task => {

const myQuote = task.quotes?.find(
  q =>
    (q.technician?._id || q.technician)
      ?.toString() === userId?.toString()
);

return(

<motion.div
key={task._id}
whileHover={{ y:-4 }}
className="bg-gradient-to-br from-white to-indigo-50
border border-indigo-100
hover:border-indigo-300 hover:ring-2 hover:ring-indigo-100
transition-all duration-300
shadow-sm hover:shadow-xl
p-6 rounded-2xl mb-6"
>

<div className="flex justify-between items-start gap-4">

{/* LEFT */}
<div className="flex-1">

{/* TITLE + PRIORITY */}
<div className="flex items-center gap-2">

<h4 className="font-semibold text-lg text-gray-800">
⚡ {task.title}
</h4>

{task.urgency === "High" && (
<span className="bg-red-100 text-red-600 px-2 py-0.5 text-xs rounded-full font-semibold">
High
</span>
)}

{task.urgency === "Medium" && (
<span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 text-xs rounded-full font-semibold">
Medium
</span>
)}

</div>

{/* LOCATION */}
<p className="text-gray-500 flex gap-2 mt-1 text-sm">
<MapPin size={14}/> {task.location}
</p>

{/* DISTANCE */}
{task.distance && (
<div className="mt-2 inline-flex items-center
bg-gray-100 px-3 py-1 rounded-full text-xs">
📍 {task.distance.toFixed(1)} km away
</div>
)}

{/* REWARD */}
<div className="mt-3 inline-flex items-center
bg-indigo-50 text-indigo-700
px-3 py-1 rounded-full text-sm font-semibold">

{task.reward > 0 ? `₹ ${task.reward}` : "Quote Based"}

</div>

{/* MATCH LABEL */}
{task.matchScore > 80 && (
<p className="text-xs text-green-600 font-semibold mt-2">
🔥 High Skill Match
</p>
)}

{/* MATCH BAR */}
{task.matchScore !== undefined && (
<div className="mt-2">
<div className="flex justify-between text-xs text-gray-400">
<span>Match</span>
<span>{task.matchScore || 0}%</span>
</div>

<div className="h-2 bg-gray-200 rounded-full mt-1 overflow-hidden">
<div
className="h-full bg-gradient-to-r from-indigo-500 to-blue-500"
style={{width:`${task.matchScore || 0}%`}}
></div>
</div>
</div>
)}

{/* QUOTE FORM (LOGIC SAME) */}
{task.status === "Open" && !myQuote && (

<div className="mt-5 border-t pt-4">

<input
type="number"
placeholder="Your Price ₹"
className="border focus:border-indigo-500
focus:ring-2 focus:ring-indigo-100
p-2 rounded-lg w-full mb-2 outline-none"
value={quotePrice[task._id] || ""}
onChange={(e)=>
setQuotePrice(prev=>({...prev,[task._id]:e.target.value}))
}
/>

<input
type="text"
placeholder="Message (optional)"
className="border focus:border-indigo-500
focus:ring-2 focus:ring-indigo-100
p-2 rounded-lg w-full mb-2 outline-none"
value={quoteMsg[task._id] || ""}
onChange={(e)=>
setQuoteMsg(prev=>({...prev,[task._id]:e.target.value}))
}
/>

<button
disabled={sending[task._id]}
onClick={()=>sendQuote(task._id)}
className="bg-gradient-to-r from-green-500 to-emerald-600
hover:from-green-600 hover:to-emerald-700
text-white w-full p-2 rounded-xl transition">
{sending[task._id] ? "Sending..." : "Send Quote"}
</button>

</div>

)}

{task.status === "Open" && myQuote && (
<div className="mt-5 bg-green-50 text-green-700
p-2 rounded-xl text-center font-semibold text-sm">
Quote Sent ✅
</div>
)}

</div>

{/* RIGHT SIDE ACTION */}
<div className="flex flex-col gap-3">

<button
onClick={()=>navigate(`/technician/task/${task._id}`)}
className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-xl text-sm">
View
</button>

{task.status === "Quote Selected" &&
(task.assignedTo?._id || task.assignedTo)?.toString() === userId?.toString() && (

<button
onClick={async()=>{
await acceptTask(task._id);
alert("Task Accepted ✅");
navigate("/technician/dashboard");
}}
className="bg-indigo-600 hover:bg-indigo-700
text-white px-5 py-2 rounded-xl text-sm">
Accept
</button>

)}

</div>

</div>

</motion.div>

)})}

</div>

<div className="bg-white shadow-xl rounded-3xl p-6 h-fit sticky top-10">

<h3 className="font-semibold mb-4">
Technician Performance
</h3>

<p>Jobs Available : {totalJobs}</p>
<p>High Match : {highMatch}</p>
<p>Avg Reward : ₹{avgReward.toFixed(0)}</p>

<button className="mt-6 bg-green-600 text-white w-full p-3 rounded-xl">
Available
</button>

</div>

</div>

</div>

</div>

);

}

function MenuItem({icon,label,go,active}){
return(
<div
onClick={go}
className={`flex items-center gap-3 cursor-pointer p-2 rounded-lg
${active?"bg-white/20":"hover:bg-white/10"}`}>
{icon}
{label}
</div>
);
}

function Stat({title,value,icon}){
return(
<motion.div whileHover={{y:-4}}
className={`bg-gradient-to-br ${
title==="Total Jobs" ? "from-blue-200 to-blue-300" :
title==="High Match" ? "from-purple-200 to-purple-300" :
title==="Avg Reward" ? "from-green-200 to-green-300" :
"from-orange-200 to-orange-300"
} shadow-lg rounded-2xl p-6`}>
<div className="flex justify-between">
<div className="bg-indigo-100 p-2 rounded-xl">
{icon}
</div>
<p>{title}</p>
</div>
<h3 className="text-2xl font-bold mt-3">
{value}
</h3>
</motion.div>
);
}