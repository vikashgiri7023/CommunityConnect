import ChatBox from "../../components/ChatBox";
import { useEffect, useState, useRef, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../../utils/axiosConfig";
import { motion, AnimatePresence } from "framer-motion";
import { io } from "socket.io-client";

import {
  IndianRupee,
  MapPin,
  Clock,
  Star,
  User,
  Sparkles
} from "lucide-react";

export default function TaskDetail() {

  const [viewTech, setViewTech] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [quotes, setQuotes] = useState([]);
  const [selecting, setSelecting] = useState(false);

  const socketRef = useRef(null);

  const fetchTask = async () => {
    const res = await axios.get(`/tasks/${id}`);
    setTask(res.data);
  };

  const fetchQuotes = async () => {
    const res = await axios.get(`/tasks/${id}/quotes`);
    setQuotes(res.data);
  };

  const selectQuote = async (quoteId) => {
    setSelecting(true);
    await axios.post(`/tasks/${id}/select-quote`, { quoteId });
    await fetchTask();
    await fetchQuotes();
    setSelecting(false);
  };

  useEffect(() => {
    socketRef.current = io("http://localhost:5000");

    socketRef.current.on("taskUpdated", (taskId) => {
      if (taskId === id) {
        fetchTask();
        fetchQuotes();
      }
    });

    fetchTask();
    fetchQuotes();

    return () => socketRef.current.disconnect();
  }, [id]);

  const analytics = useMemo(() => {
    if (!quotes.length) return null;
    const prices = quotes.map(q => q.price);
    return {
      min: Math.min(...prices),
      avg: Math.round(prices.reduce((a,b)=>a+b,0)/prices.length)
    };
  }, [quotes]);

  if (!task) return <div className="p-10">Loading...</div>;

  const showPay =
    task.status === "Completed" &&
    task.paymentStatus === "Pending" &&
    task.assignedTo;

  return (

    <div className="w-full p-6 md:p-10">

      {/* ⭐ Floating SaaS Background Blobs */}
      <div className="absolute w-[500px] h-[500px] bg-purple-300/30 blur-3xl rounded-full top-[-100px] right-[-100px]"/>
      <div className="absolute w-[400px] h-[400px] bg-indigo-300/30 blur-3xl rounded-full bottom-[-100px] left-[-100px]"/>

      <div className="max-w-7xl mx-auto px-6 py-12 grid lg:grid-cols-3 gap-10">

        {/* LEFT */}
        <div className="lg:col-span-2 space-y-8">

          {/* TASK CARD */}
          <motion.div
            initial={{opacity:0,y:30}}
            animate={{opacity:1,y:0}}
            className="bg-white/70 backdrop-blur-xl border border-white/40
            rounded-3xl shadow-xl p-8">

            <h1 className="text-3xl font-bold">{task.title}</h1>

            <div className="mt-4 inline-block bg-indigo-100 text-indigo-700 px-4 py-2 rounded-xl font-semibold mb-4">
              Status : {task.status}
            </div>
            {task.assignedTo &&
 (task.status === "Quote Selected" || 
  task.status === "Accepted" || 
  task.status === "In Progress") && (

<button
onClick={()=>navigate(`/user/track/${task._id}`)}

className="mt-2 flex items-center gap-3 
bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500
text-white px-6 py-3 rounded-2xl shadow-lg
hover:scale-105 hover:shadow-2xl transition-all duration-300
relative overflow-hidden group">

{/* 🔥 Shine Effect */}
<span className="absolute inset-0 
bg-gradient-to-r from-transparent via-white/40 to-transparent
translate-x-[-100%] group-hover:translate-x-[100%]
transition duration-700"></span>

{/* 📍 ICON */}
<span className="text-lg">📍</span>

{/* TEXT */}
<span className="font-semibold tracking-wide">
Track Technician Live
</span>

{/* 🔴 LIVE DOT */}
<span className="w-2 h-2 bg-green-400 rounded-full animate-ping"></span>

</button>

)}

            <p className="text-gray-500 mt-4">{task.description}</p>

            <div className="flex gap-4 mt-6">
              <Chip icon={<Clock size={16}/>}>{task.urgency}</Chip>
              <Chip icon={<MapPin size={16}/>}>{task.location}</Chip>
            </div>

          </motion.div>

          {/* QUOTES */}
          {task.status === "Open" && (
            <motion.div
              initial={{opacity:0,y:30}}
              animate={{opacity:1,y:0}}
              className="space-y-4">

              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Technician Quotes</h2>
                {analytics &&
                  <div className="text-sm text-gray-500">
                    Avg ₹{analytics.avg}
                  </div>
                }
              </div>

              {quotes.length === 0 &&
                <motion.div
                  animate={{opacity:[0.4,1,0.4]}}
                  transition={{repeat:Infinity,duration:2}}
                  className="text-center text-gray-400 py-16 bg-white/60 rounded-3xl">
                  <Sparkles className="mx-auto mb-3"/>
                  Waiting for technician quotes...
                </motion.div>
              }

              {quotes.map(q => {

                const cheapest = analytics && q.price === analytics.min;

                return (
                  <motion.div
                    key={q._id}
                    whileHover={{y:-6}}
                    className={`bg-white rounded-2xl p-6 flex justify-between
                    shadow-lg transition border
                    ${cheapest ? "border-green-400 animate-pulse" : ""}`}>

                    <div>
                      <p className="font-semibold flex gap-2 items-center">
                        {q.technician?.name}

                        {cheapest &&
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                            Best Price
                          </span>
                        }
                      </p>

                      <div className="text-3xl font-bold text-indigo-600 mt-1">
                        ₹ {q.price}
                      </div>

                      {q.message &&
                        <p className="mt-2 text-sm bg-gray-100 p-2 rounded-xl">
                          💬 {q.message}
                        </p>
                      }
                    </div>

                    <div className="flex flex-col gap-3">

                      <button
                        onClick={()=>setViewTech(q.technician)}
                        className="px-4 py-1 rounded-lg bg-gray-200 hover:bg-gray-300">
                        View
                      </button>

                      <button
                        disabled={selecting}
                        onClick={()=>selectQuote(q._id)}
                        className="px-6 py-2 rounded-xl text-white
                        bg-gradient-to-r from-indigo-600 to-purple-600
                        hover:scale-105 active:scale-95 transition shadow-lg">
                        Select
                      </button>

                    </div>

                  </motion.div>
                );
              })}

            </motion.div>
          )}

        </div>

        {/* PRICE CARD */}
      <div className="sticky top-24 h-fit">

<motion.div
initial={{opacity:0, y:40, scale:.95}}
animate={{opacity:1, y:0, scale:1}}
transition={{duration:.5}}

className="relative overflow-hidden
bg-gradient-to-br from-indigo-700 via-purple-700 to-fuchsia-600
text-white p-9 rounded-[34px]
shadow-[0_40px_120px_rgba(99,102,241,0.6)]">

{/* ⭐ Neon Border Glow */}
<div className="absolute inset-0 rounded-[34px]
border border-white/20"/>

<motion.div
animate={{
boxShadow:[
"0 0 0px rgba(255,255,255,0.2)",
"0 0 60px rgba(255,255,255,0.3)",
"0 0 0px rgba(255,255,255,0.2)"
]
}}
transition={{repeat:Infinity,duration:3}}
className="absolute inset-0 rounded-[34px]"
/>

{/* ⭐ Floating Gradient Blob */}
<motion.div
animate={{
x:[0,30,0],
y:[0,20,0]
}}
transition={{repeat:Infinity,duration:8}}
className="absolute -top-20 -right-20 w-56 h-56
bg-white/20 rounded-full blur-3xl"
/>

{/* ⭐ Shine Overlay */}
<div className="absolute inset-0
bg-gradient-to-tr from-white/10 via-transparent to-white/20"/>

{/* ⭐ TITLE */}
<p className="text-white/80 tracking-wider text-sm uppercase">
Service Price
</p>

{/* ⭐ PRICE */}
<div className="flex items-end gap-2 mt-3">

<motion.div
animate={{scale:[1,1.08,1]}}
transition={{repeat:Infinity,duration:2}}
className="text-6xl font-extrabold tracking-tight">

₹ {task.reward}

</motion.div>

</div>

{/* ⭐ MARKETPLACE TRUST */}
<div className="mt-4 space-y-1 text-xs text-white/80">

<p className="flex items-center gap-2">
🔒 Secure Escrow Payment
</p>

<p className="flex items-center gap-2">
⭐ Trusted Technician Verified
</p>

<p className="flex items-center gap-2">
💬 Chat & Support Available
</p>

</div>

{/* ⭐ PLATFORM FEE PREVIEW */}
<div className="mt-5 bg-white/10 backdrop-blur-md
rounded-xl p-3 text-sm">

<div className="flex justify-between">
<span>Service Amount</span>
<span>₹ {task.reward}</span>
</div>

<div className="flex justify-between text-white/70">
<span>Platform Fee</span>
<span>₹ {Math.round(task.reward * 0.05)}</span>
</div>

<div className="flex justify-between font-bold mt-1">
<span>Total Pay</span>
<span>₹ {task.reward + Math.round(task.reward * 0.05)}</span>
</div>

</div>

{/* ⭐ CTA */}
{showPay && (

<motion.button
onClick={()=>navigate(`/user/payment/${task._id}`)}

whileHover={{
scale:1.06,
boxShadow:"0 20px 40px rgba(0,0,0,0.3)"
}}
whileTap={{scale:.95}}

className="mt-7 w-full bg-white text-indigo-700
py-4 rounded-2xl font-bold text-lg
flex items-center justify-center gap-3
shadow-xl relative overflow-hidden">

<motion.span
animate={{x:["-100%","100%"]}}
transition={{repeat:Infinity,duration:2}}
className="absolute inset-0
bg-gradient-to-r from-transparent via-white/40 to-transparent"/>

💳 Pay Securely

</motion.button>

)}

{/* ⭐ FOOTER TRUST */}
<p className="text-[11px] text-white/70 text-center mt-4">
100% Money Protection Guarantee
</p>

</motion.div>

</div>  

      </div>

      {task?.assignedTo && task.status !== "Open" &&
        <ChatBox taskId={task._id}/>
      }

      {/* MODAL */}
      {/* SIMPLE CLASSIC MODAL */}
<AnimatePresence>
{viewTech && (

<motion.div
initial={{opacity:0}}
animate={{opacity:1}}
exit={{opacity:0}}
className="fixed inset-0 bg-black/50 backdrop-blur-md
flex items-center justify-center z-50">

<motion.div
initial={{scale:.6,y:80}}
animate={{scale:1,y:0}}
exit={{scale:.6,y:80}}
transition={{type:"spring", stiffness:120}}
className="bg-white w-[540px] max-h-[90vh] overflow-y-auto
rounded-[32px] shadow-[0_50px_150px_rgba(0,0,0,0.45)] p-8 relative">

{/* HEADER */}
<div className="flex justify-between items-center mb-6">
<h2 className="text-2xl font-bold tracking-tight">
Technician Profile
</h2>

<button
onClick={()=>setViewTech(null)}
className="w-10 h-10 rounded-full flex items-center justify-center
hover:bg-gray-100 transition">
✕
</button>
</div>

{/* PROFILE */}
<div className="flex items-center gap-4 mb-6">

<motion.div
animate={{boxShadow:[
"0 0 0px rgba(99,102,241,0.4)",
"0 0 25px rgba(99,102,241,0.7)",
"0 0 0px rgba(99,102,241,0.4)"
]}}
transition={{repeat:Infinity,duration:2}}
className="w-16 h-16 rounded-full
bg-gradient-to-br from-indigo-500 to-purple-600
text-white flex items-center justify-center text-2xl font-bold">
{viewTech.name?.charAt(0)}
</motion.div>

<div>
<div className="flex items-center gap-2">

<p className="font-semibold text-lg">
{viewTech.name}
</p>

<motion.span
animate={{scale:[1,1.1,1]}}
transition={{repeat:Infinity,duration:1}}
className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
✔ Verified
</motion.span>

</div>

<div className="flex items-center gap-3 mt-1">

<div className="flex gap-1">
{[1,2,3,4,5].map(i=>(
<Star
key={i}
size={16}
className={i <= (viewTech.rating || 0)
? "text-yellow-400 fill-yellow-400"
: "text-gray-300"}
/>
))}
</div>

<motion.span
animate={{opacity:[.3,1,.3]}}
transition={{repeat:Infinity,duration:1.5}}
className="text-xs text-green-600 font-semibold">
● Online
</motion.span>

</div>
</div>

</div>

{/* INFO */}
<div className="grid grid-cols-2 gap-4 mb-6">

<div className="bg-gradient-to-br from-indigo-50 to-purple-50
rounded-xl p-4 text-center">
<p className="text-gray-400 text-sm">Experience</p>
<p className="font-bold text-lg">
{viewTech.experience || 0} yrs
</p>
</div>

<div className="bg-gradient-to-br from-indigo-50 to-purple-50
rounded-xl p-4 text-center">
<p className="text-gray-400 text-sm">Earnings</p>
<p className="font-bold text-lg">
₹ {viewTech.totalEarnings || 0}
</p>
</div>

</div>

{/* SKILLS */}
<div className="mb-6">
<p className="text-gray-400 text-sm mb-2">Skills</p>

<div className="flex flex-wrap gap-2">
{(viewTech.skills?.length)
? viewTech.skills.map((s,i)=>(
<span
key={i}
className="bg-indigo-100 text-indigo-700
px-3 py-1 rounded-full text-sm">
{s}
</span>
))
: <span className="text-gray-400">Not specified</span>
}
</div>
</div>

{/* PORTFOLIO */}
<div className="mb-6">
<p className="text-gray-400 text-sm mb-2">Portfolio</p>

<div className="flex gap-3">
{[1,2,3].map(i=>(
<motion.div
whileHover={{scale:1.08}}
key={i}
className="w-[130px] h-[100px]
bg-gradient-to-br from-gray-200 to-gray-300
rounded-xl cursor-pointer"/>
))}
</div>
</div>

{/* REVIEWS */}
<div className="mb-6 space-y-3">

<motion.div whileHover={{scale:1.02}}
className="bg-gray-50 p-3 rounded-xl text-sm flex gap-2">
⭐⭐⭐⭐⭐ Great service, very fast!
</motion.div>

<motion.div whileHover={{scale:1.02}}
className="bg-gray-50 p-3 rounded-xl text-sm flex gap-2">
⭐⭐⭐⭐ Good work and polite behaviour.
</motion.div>

</div>

{/* ACTION */}
<div className="flex gap-3 mt-6">

<motion.button
whileHover={{scale:1.05}}
whileTap={{scale:.95}}
className="flex-1 flex items-center justify-center gap-2
bg-gradient-to-r from-indigo-600 to-purple-600
text-white py-3 rounded-xl font-semibold shadow-lg">

⚡ Hire Now
</motion.button>

<motion.button
whileHover={{scale:1.05}}
whileTap={{scale:.95}}
className="flex-1 flex items-center justify-center gap-2
border border-gray-300 py-3 rounded-xl font-semibold">

📞 Call
</motion.button>

</div>

</motion.div>
</motion.div>

)}
</AnimatePresence>

    </div>
  );
}

function Chip({ icon, children }) {
  return (
    <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full">
      {icon}
      {children}
    </div>
  );
}

function RatingStars({ rating = 0 }) {
  return (
    <div className="flex gap-1 mt-3">
      {[1,2,3,4,5].map(i=>(
        <Star key={i}
          size={18}
          className={i <= rating
            ? "text-yellow-400 fill-yellow-400"
            : "text-gray-300"} />
      ))}
    </div>
  );
}