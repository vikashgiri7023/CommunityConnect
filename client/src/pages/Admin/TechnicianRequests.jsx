import { useEffect, useState } from "react";
import axios from "../../utils/axiosConfig";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck } from "lucide-react";

export default function TechnicianRequests() {

  const [requests,setRequests]=useState([]);
  const [selected,setSelected]=useState(null);
  const [tab,setTab]=useState("Pending");
  const [search,setSearch]=useState("");
  const [loading,setLoading]=useState(true);

  const [rejectOpen,setRejectOpen] = useState(false);
  const [rejectReason,setRejectReason] = useState("");
const [rejectComment,setRejectComment] = useState("");

  const tabStyle = (t) => {

    if(tab===t){

      if(t==="Pending")
        return "bg-yellow-400 text-white shadow";

      if(t==="Approved")
        return "bg-green-500 text-white shadow";

      if(t==="Rejected")
        return "bg-red-500 text-white shadow";

      return "bg-indigo-600 text-white shadow";
    }

    return "bg-white border hover:scale-105 transition";
  };

  const fetchRequests=async()=>{
    try{
      setLoading(true);
      const res=await axios.get("/technician-request/all");
      setRequests(res.data?.requests || res.data || []);
    }catch{
      toast.error("Failed to load");
    }finally{
      setLoading(false);
    }
  };

  useEffect(()=>{ fetchRequests(); },[]);

  const handleApprove=async(id)=>{
    await axios.put(`/technician-request/approve/${id}`);
    toast.success("Approved 🚀");
    fetchRequests();
    setSelected(null);
  };

  const handleReject = async () => {
  try {

    if(!rejectReason){
      alert("Please select reason");
      return;
    }

    await axios.put(
  `/technician-request/reject/${selected._id}`,
  {
    reason: rejectReason,
    comment: rejectComment
  }
);

    alert("Request Rejected ✅");

    setRejectOpen(false);
    setRejectReason("");
    setRejectComment("");

    fetchRequests();   // ⭐ list refresh

  } catch(err){
    alert(err.response?.data?.message || "Reject Failed");
  }
};

  const filtered=requests.filter(r=>{
    const matchSearch=r.user?.name?.toLowerCase().includes(search.toLowerCase());
    const matchTab=tab==="All" || r.status===tab;
    return matchSearch && matchTab;
  });

  const count=(status)=>requests.filter(r=>r.status===status).length;

  return(

  <div className="flex gap-8 relative">

    {/* LEFT LIST */}
    <div className={`flex-1 transition-all duration-500 ${selected?"mr-[500px]":""}`}>

      <div className="flex justify-between flex-wrap gap-4 mb-8">

        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Technician Applications
          </h1>
          <p className="text-gray-500 mt-1">
            Review & approve providers
          </p>
        </div>

        <input
          placeholder="Search technician..."
          className="px-4 py-2 rounded-xl border"
          onChange={(e)=>setSearch(e.target.value)}
        />

      </div>

      <div className="flex gap-3 mb-8 flex-wrap">

        {["Pending","Approved","Rejected","All"].map(t=>(
          <button
            key={t}
            onClick={()=>setTab(t)}
            className={`px-4 py-2 rounded-xl font-semibold transition-all duration-300 ${tabStyle(t)}`}
          >
            {t} ({t==="All"?requests.length:count(t)})
          </button>
        ))}

      </div>

      {loading && <p className="text-gray-400">Loading...</p>}

      <div className="grid gap-5">

        {filtered.map(req=>(

          <motion.div
            key={req._id}
            whileHover={{scale:1.02}}
            className="bg-white p-6 rounded-2xl shadow-md flex justify-between items-center"
          >

            <div className="flex gap-4 items-center">

              <div className="w-12 h-12 rounded-xl bg-indigo-500 text-white flex items-center justify-center font-bold">
                {req.user?.name?.charAt(0)}
              </div>

              <div>
                <h3 className="font-semibold flex items-center gap-2">
                  {req.user?.name}
                  {req.verified && (
                    <ShieldCheck size={16} className="text-green-500"/>
                  )}
                </h3>

                <p className="text-sm text-gray-500">
                  {req.city}, {req.state}
                </p>
              </div>

            </div>

            <button
              onClick={()=>setSelected(req)}
              className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-xl"
            >
              View Profile
            </button>

          </motion.div>

        ))}

      </div>

    </div>

    {/* RIGHT PANEL */}
   {/* RIGHT PANEL */}
<AnimatePresence>
{selected && (

<div className="fixed inset-0 flex items-center justify-center z-50">

<motion.div
initial={{ scale:.85, opacity:0, y:40 }}
animate={{ scale:1, opacity:1, y:0 }}
exit={{ scale:.8, opacity:0 }}
transition={{ duration:.3 }}
className="w-[820px] max-h-[88vh] bg-white rounded-[28px]
shadow-2xl overflow-hidden flex flex-col">

{/* HEADER */}
<div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500
p-6 text-white flex items-center justify-between">

<div className="flex items-center gap-4">
<div className="w-14 h-14 rounded-2xl bg-white/20
flex items-center justify-center text-2xl font-bold">
{selected.user?.name?.charAt(0)}
</div>

<div>
<h2 className="text-2xl font-bold">
{selected.user?.name}
</h2>
<p className="text-sm opacity-80">
📍 {selected.city}
</p>
</div>
</div>

<button
onClick={()=>setSelected(null)}
className="text-2xl hover:scale-110 transition">
✕
</button>

</div>

{/* BODY */}
{/* BODY */}
<div className="p-8 overflow-y-auto space-y-8 bg-gradient-to-b from-white to-gray-50">

{/* PROFILE HERO */}
<div className="flex items-center gap-6">

<div className="w-20 h-20 rounded-3xl bg-gradient-to-r
from-indigo-500 to-purple-600 text-white
flex items-center justify-center text-3xl font-bold shadow-xl">
{selected.user?.name?.charAt(0)}
</div>

<div>
<h2 className="text-2xl font-bold">
{selected.user?.name}
</h2>

<p className="text-gray-500 flex items-center gap-2">
📍 {selected.city}, {selected.state}
</p>

<p className="text-sm text-indigo-600 font-semibold">
{selected.availability?.replace("_"," ")}
</p>
</div>

</div>

{/* SECTION */}
<Section title="Contact Information">

<Info icon="📧" label="Email" value={selected.user?.email}/>
<Info icon="📞" label="Phone" value={selected.phone}/>

</Section>

{/* SECTION */}
<Section title="Professional Details">

<Info icon="🛠" label="Skills" value={selected.skills?.join(", ")}/>
<Info icon="⭐" label="Experience" value={`${selected.experience} years`}/>
<Info icon="📍" label="Service Radius" value={`${selected.serviceRadius} km`}/>
<Info icon="💰" label="Charge Type" value={selected.chargesType}/>

</Section>

{/* SECTION */}
<Section title="Bank Details">

<Info icon="🏦" label="Bank" value={selected.bankDetails?.bankName}/>
<Info icon="💳" label="Account No" value={selected.bankDetails?.accountNumber}/>
<Info icon="🔐" label="IFSC" value={selected.bankDetails?.ifsc}/>

</Section>

{/* SECTION */}
<Section title="Verification">

<Info icon="🪪" label="ID Type" value={selected.idType}/>
<Info icon="🔢" label="ID Number" value={selected.idNumber}/>

</Section>

{/* DOCUMENTS */}
{selected.documents?.length>0 && (
<Section title="Uploaded Documents">

<div className="flex flex-wrap gap-3">
{selected.documents.map((doc,i)=>(
<motion.div
key={i}
whileHover={{scale:1.08}}
className="px-5 py-2 rounded-full bg-white shadow border text-sm">
📄 {doc}
</motion.div>
))}
</div>

</Section>
)}

{/* ACTION BUTTONS */}


{selected.status==="Pending" && (

<div className="flex justify-center gap-6 pt-6">

<motion.button
whileHover={{scale:1.05}}
whileTap={{scale:.95}}
onClick={()=>setRejectOpen(true)}
className="bg-red-500 text-white px-8 py-3 rounded-xl">
Reject
</motion.button>

<motion.button
whileHover={{scale:1.05}}
whileTap={{scale:.95}}
onClick={()=>handleApprove(selected._id)}
className="bg-green-600 text-white px-8 py-3 rounded-xl">
Approve
</motion.button>

</div>

)}

</div>

</motion.div>

</div>

)}
</AnimatePresence>

{/* ⭐ REJECT POPUP */}
<AnimatePresence>
{rejectOpen && (

<div className="fixed inset-0 flex items-center justify-center z-50">

<motion.div
initial={{ scale:.8, opacity:0, y:40 }}
animate={{ scale:1, opacity:1, y:0 }}
exit={{ scale:.8, opacity:0 }}
transition={{ duration:.25 }}
className="w-[420px] bg-white rounded-[26px] shadow-2xl p-7">

{/* ⭐ TITLE */}
<div className="flex items-center gap-3 mb-5">
<div className="w-10 h-10 rounded-full bg-red-100
flex items-center justify-center text-red-600 text-xl">
⚠️
</div>

<h2 className="text-xl font-bold">
Reject Technician Request
</h2>
</div>

{/* ⭐ SELECT */}
<select
value={rejectReason}
onChange={(e)=>setRejectReason(e.target.value)}
className="w-full border p-3 rounded-xl mb-4"
>
<option value="">Select Reason</option>
<option>Low Experience</option>
<option>High Expected Charge</option>
<option>Skill Not Matching</option>
<option>Incomplete Profile</option>
<option>Bad Rating</option>
</select>

{/* ⭐ TEXTAREA */}
<textarea
value={rejectComment}
onChange={(e)=>setRejectComment(e.target.value)}
placeholder="Additional Feedback"
className="w-full border p-3 rounded-xl mb-4"
/>

{/* ⭐ ACTION BUTTONS */}
<div className="flex justify-end gap-3">

<button
onClick={()=>setRejectOpen(false)}
className="px-5 py-2 rounded-xl border
hover:bg-gray-50 transition font-medium">
Cancel
</button>

<button
onClick={handleReject}
className="bg-red-500 text-white px-5 py-2 rounded-xl">
Confirm Reject
</button>

</div>

</motion.div>

</div>

)}
</AnimatePresence>

  </div>

  );
}

function Card({title,value}){
return(
<div className="bg-gray-50 p-4 rounded-xl shadow-sm border">
<p className="text-gray-500 text-xs">{title}</p>
<p className="font-semibold mt-1">
{value || "Not specified"}
</p>
</div>
);
}

function Stat({label,value}){
return(
<div className="bg-gradient-to-br from-gray-50 to-white
p-4 rounded-xl shadow-sm border text-center">
<p className="text-xs text-gray-500">{label}</p>
<p className="font-bold mt-1">
{value || "N/A"}
</p>
</div>
);
}
const Section = ({title,children})=>(
<div>
<h3 className="text-lg font-bold text-indigo-600 mb-3">
{title}
</h3>

<div className="bg-white rounded-3xl p-5 shadow
space-y-4 border hover:shadow-lg transition">
{children}
</div>
</div>
);

const Info = ({icon,label,value})=>(
<div className="flex items-center gap-4 p-3 rounded-xl
hover:bg-gray-50 transition">

<div className="text-2xl">{icon}</div>

<div>
<p className="text-xs text-gray-400">{label}</p>
<p className="font-semibold">
{value || "Not provided"}
</p>
</div>

</div>
);