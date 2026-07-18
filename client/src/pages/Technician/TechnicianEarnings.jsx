import TechnicianSidebar from "../../components/TechnicianSidebar";
import { useEffect, useState } from "react";
import axios from "../../utils/axiosConfig";
import {
TrendingUp,
Wallet
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function TechnicianEarnings(){

const navigate=useNavigate();
const [selectedPayment, setSelectedPayment] = useState(null);
const [stats,setStats]=useState({});
const [history,setHistory]=useState([]);

useEffect(()=>{

fetchDashboard();
fetchEarnings();

},[]);

const fetchDashboard=async()=>{
const res=await axios.get("/technician/dashboard");
setStats(res.data||{});
};

const fetchEarnings=async()=>{
const res=await axios.get("/technician/earnings");
setHistory(res.data.transactions||[]);
};

const total=stats?.totalEarnings||0;
const completed=stats?.completedJobs||0;
const completion=stats?.completionRate||0;

/* ⭐ REAL DATE FILTER */
const todayDate=new Date();

const todayEarn=history
.filter(t=>new Date(t.createdAt).toDateString()===todayDate.toDateString())
.reduce((sum,t)=>sum+(t.technicianEarning||0),0);

const weekEarn=history
.filter(t=>{
const d=new Date(t.createdAt);
return (todayDate-d)/(1000*60*60*24)<=7;
})
.reduce((sum,t)=>sum+(t.technicianEarning||0),0);

const monthEarn=history
.filter(t=>{
const d=new Date(t.createdAt);
return (todayDate-d)/(1000*60*60*24)<=30;
})
.reduce((sum,t)=>sum+(t.technicianEarning||0),0);

return(

<div className="flex">
<TechnicianSidebar/>


{/* MAIN */}
<div className="flex-1 p-10 bg-gradient-to-br from-blue-200 via-indigo-100 to-blue-200 min-h-screen">

<h1 className="text-4xl font-bold mb-2">
Earnings Dashboard 💰
</h1>

<p className="text-gray-600 mb-10">
Track your real income & performance
</p>

{/* STATS */}
<div className="grid md:grid-cols-4 gap-6 mb-10">

<Card index={0} icon={<Wallet/>} title="Total Earnings" value={`₹${total}`}/>
<Card index={1} icon={<TrendingUp/>} title="Today" value={`₹${todayEarn}`}/>
<Card index={2} icon={<TrendingUp/>} title="Weekly" value={`₹${weekEarn}`}/>
<Card index={3} icon={<TrendingUp/>} title="Monthly" value={`₹${monthEarn}`}/>

</div>

{/* PERFORMANCE */}
<div className="bg-white rounded-3xl shadow-xl p-8 mb-10">

<h2 className="text-xl font-semibold mb-6">
Performance Overview
</h2>

<p className="text-gray-500 mb-2">Completed Jobs</p>

<h3 className="text-2xl font-bold mb-6">
{completed}
</h3>

<div className="w-full bg-gray-200 h-4 rounded-full">

<div
className="bg-gradient-to-r from-indigo-500 to-purple-600 h-4 rounded-full"
style={{width:`${completion}%`}}
></div>

</div>

<p className="mt-3 font-semibold">
Completion Rate : {completion}%
</p>

</div>
{selectedPayment && (
  <div className="fixed inset-0 bg-black/25 flex items-center justify-center z-50">

    <div className="w-[640px] bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.2)] border">

      {/* ===== HEADER ===== */}
      <div className="flex justify-between items-start px-6 py-5 border-b">

        <div>
          <p className="text-[11px] text-gray-500 uppercase tracking-wide">
            Payment Receipt
          </p>

          <h2 className="text-xl font-semibold mt-1">
            ₹{selectedPayment.technicianEarning}
          </h2>

          <p className="text-xs text-gray-400 mt-1">
            {selectedPayment.paidAt
              ? new Date(selectedPayment.paidAt).toLocaleString()
              : "Not Paid"}
          </p>
        </div>

        <div className="text-right">

          <span className="inline-block px-3 py-[3px] text-xs rounded-full bg-green-100 text-green-700">
            {selectedPayment.paymentStatus}
          </span>

          <button
            onClick={() => setSelectedPayment(null)}
            className="block mt-3 text-gray-400 hover:text-black text-lg"
          >
            ✕
          </button>

        </div>
      </div>

      {/* ===== BODY ===== */}
      <div className="px-6 py-5 space-y-6">

        {/* GRID INFO */}
        <div className="grid grid-cols-2 gap-6 text-sm">

          <div>
            <p className="text-gray-500 text-xs">Task</p>
            <p className="font-medium mt-1">{selectedPayment.title}</p>
          </div>

          <div>
            <p className="text-gray-500 text-xs">Client</p>
            <p className="font-medium mt-1">
              {selectedPayment.postedBy?.name}
            </p>
          </div>

          <div>
            <p className="text-gray-500 text-xs">Payment Method</p>
            <p className="mt-1">
              {selectedPayment.stripePaymentIntentId ? "Card / Stripe" : "Manual"}
            </p>
          </div>

          <div>
            <p className="text-gray-500 text-xs">Payment ID</p>

            <div className="flex items-center justify-between mt-1 border rounded-md px-2 py-1 bg-gray-50">

              <span className="font-mono text-[11px] truncate">
                {selectedPayment.stripePaymentIntentId || "N/A"}
              </span>

              <button
                onClick={() =>
                  navigator.clipboard.writeText(
                    selectedPayment.stripePaymentIntentId || ""
                  )
                }
                className="text-blue-600 text-[11px]"
              >
                Copy
              </button>

            </div>
          </div>

        </div>

        {/* ===== BREAKDOWN ===== */}
        <div className="border rounded-lg">

          <div className="px-4 py-2 text-sm font-medium bg-gray-50 border-b">
            Payment Breakdown
          </div>

          <div className="p-4 space-y-3 text-sm">

            <div className="flex justify-between">
              <span className="text-gray-500">Total Paid</span>
              <span>₹{selectedPayment.amountPaid || 0}</span>
            </div>

            <div className="flex justify-between text-red-500">
              <span>Platform Fee</span>
              <span>- ₹{selectedPayment.platformCommission || 0}</span>
            </div>

            <div className="flex justify-between font-semibold text-base border-t pt-3">
              <span>Your Earnings</span>
              <span className="text-green-600">
                ₹{selectedPayment.technicianEarning || 0}
              </span>
            </div>

          </div>

        </div>

      </div>

      {/* ===== FOOTER ===== */}
      <div className="flex justify-end gap-3 px-6 py-4 border-t">

        <button
          onClick={() => setSelectedPayment(null)}
          className="px-4 py-1 text-sm border rounded-md hover:bg-gray-100"
        >
          Close
        </button>

      </div>

    </div>
  </div>
)}

{/* TRANSACTION LIST */}
<div className="bg-white rounded-3xl shadow-xl p-8">

<h2 className="text-xl font-semibold mb-6">
Earning History
</h2>

{history.map((t) => (
  <div
    key={t._id}
    className="flex justify-between items-center border-b py-4"
  >

    {/* LEFT SIDE */}
    <div className="space-y-1">
      <p className="font-semibold text-lg">{t.title}</p>

      <p className="text-xs text-gray-400">
        📅 {t.paidAt ? new Date(t.paidAt).toLocaleDateString() : "Not Paid"}
      </p>

      <p className="text-xs text-gray-400">
        👤 {t.postedBy?.name}
      </p>
    </div>

    {/* RIGHT SIDE */}
    <div className="text-right space-y-2">

      <p className="text-green-600 font-bold text-lg">
        ₹{t.technicianEarning || 0}
      </p>

      <button
  onClick={() => setSelectedPayment(t)}
  className="px-3 py-1 text-xs font-medium border border-gray-300 rounded-md hover:bg-gray-100"
>
  View
</button>

    </div>

  </div>
))}

</div>

</div>

</div>

);
}


function Card({icon,title,value,index}){

const colors = [
"from-blue-200 to-blue-300",
"from-purple-200 to-pink-200",
"from-orange-200 to-yellow-200",
"from-green-200 to-emerald-200"
];

return(
<div className={`bg-gradient-to-br ${colors[index]} 
shadow-lg rounded-2xl p-6 border border-white/40`}>
  
  <div className="flex justify-between items-center">
    
    <div className="bg-white/60 backdrop-blur p-2 rounded-xl">
      {icon}
    </div>

    <p className="text-gray-700 font-medium">{title}</p>

  </div>

  <h3 className="text-2xl font-bold mt-4 text-gray-800">
    {value}
  </h3>

</div>
);
}