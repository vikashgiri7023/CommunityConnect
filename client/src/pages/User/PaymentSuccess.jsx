import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../../utils/axiosConfig";
import PageWrapper from "../../components/Common/PageWrapper";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";

import {
  CheckCircle,
  IndianRupee,
  User,
  MapPin,
  Clock,
  Download,
  ShieldCheck,
  Copy,
  Share2
} from "lucide-react";

export default function PaymentSuccess() {

  const { taskId } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [seconds, setSeconds] = useState(15);

 /* ⭐ Fetch Task */
useEffect(() => {
  axios.get(`/tasks/${taskId}`)
    .then(res => setTask(res.data))
    .catch(err => console.log(err));
}, [taskId]);


useEffect(() => {

  const confirmPayment = async () => {
    try {

      const paymentIntentId =
        localStorage.getItem("paymentIntentId");
 
      if (!paymentIntentId) return;

      await axios.post("/tasks/confirm-payment", {
        paymentIntentId
      });

      localStorage.removeItem("paymentIntentId");

      // 🔥 IMPORTANT FIX
      const res = await axios.get(`/tasks/${taskId}`);
      setTask(res.data);

      console.log("✅ Payment confirmed & UI updated");

    } catch (err) {
      console.log("❌ Payment confirm error", err);
    }
  };

  confirmPayment();

}, []);


/* ⭐ Confetti only ONCE */
useEffect(() => {
  confetti({
    particleCount: 150,
    spread: 90,
    origin: { y: 0.6 }
  });
}, []);

/* ⭐ ULTRA STABLE TIMER */
useEffect(() => {

  if (seconds <= 0) {
    navigate(`/user/rate/${taskId}`);
    return;
  }

  const timer = setTimeout(() => {
    setSeconds(prev => prev - 1);
  }, 1000);

  return () => clearTimeout(timer);

}, [seconds, navigate, taskId]);

if (!task)
  return (
    <div className="p-20 text-center text-gray-500">
      Loading payment details...
    </div>
  );

  /* ⭐ REAL PDF DOWNLOAD */
  const downloadReceipt = () => {

  const html = `
  <html>
  <head>
    <title>CommunityConnect Invoice</title>

    <style>
      body{
        font-family: Arial, sans-serif;
        background:#f3f4f6;
        padding:40px;
      }

      .invoice{
        max-width:750px;
        margin:auto;
        background:white;
        border-radius:16px;
        overflow:hidden;
        box-shadow:0 30px 60px rgba(0,0,0,0.15);
      }

      .header{
        background:linear-gradient(135deg,#4f46e5,#9333ea);
        color:white;
        padding:30px;
      }

      .brand{
        font-size:28px;
        font-weight:bold;
      }

      .badge{
        background:#22c55e;
        padding:6px 14px;
        border-radius:30px;
        font-size:12px;
        float:right;
      }

      .content{
        padding:30px;
      }

      .row{
        display:flex;
        justify-content:space-between;
        padding:12px 0;
        border-bottom:1px solid #eee;
        font-size:15px;
      }

      .total{
        display:flex;
        justify-content:space-between;
        margin-top:20px;
        font-size:24px;
        font-weight:bold;
        color:#4f46e5;
      }

      .txn{
        margin-top:20px;
        background:#f1f5f9;
        padding:10px;
        border-radius:8px;
        font-size:13px;
      }

      .footer{
        margin-top:30px;
        text-align:center;
        font-size:13px;
        color:#666;
      }

    </style>

  </head>

  <body>

    <div class="invoice">

      <div class="header">
        <div class="brand">CommunityConnect</div>
        <div class="badge">Payment Success</div>
        <div style="margin-top:10px;font-size:14px;">
           Hyperlocal Service Marketplace
        </div>
      </div>

      <div class="content">

        <div class="row">
          <span>Service</span>
          <span>${task.title}</span>
        </div>

        <div class="row">
          <span>Technician</span>
          <span>${task.assignedTo?.name}</span>
        </div>

        <div class="row">
          <span>Location</span>
          <span>${task.location}</span>
        </div>

        <div class="row">
          <span>Date</span>
          <span>${new Date().toLocaleString()}</span>
        </div>

        <div class="txn">
          Transaction ID : ${task._id}
        </div>

        <div class="total">
          <span>Total Paid</span>
          <span>₹ ${task.amountPaid || task.reward}</span>
        </div>

        <div class="footer">
          This payment is securely held in escrow until job confirmation.<br/>
          Thank you for choosing CommunityConnect ❤️
        </div>

      </div>

    </div>

  </body>
  </html>
  `;

 const blob = new Blob([html], { type: "text/html" });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "CommunityConnect_Invoice.html";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

   

  const copyTxn = () => {
    navigator.clipboard.writeText(task._id);
    alert("Transaction ID Copied");
  };

  return (
    <PageWrapper>

      <div className="min-h-screen bg-gradient-to-br
      from-indigo-50 via-white to-purple-100 p-10">

        <div className="max-w-7xl mx-auto">

          {/* HERO */}
          <motion.div
            initial={{ scale:0 }}
            animate={{ scale:1 }}
            className="text-center mb-14">

            <CheckCircle size={130}
              className="text-green-500 mx-auto drop-shadow-lg"/>

            <h1 className="text-5xl font-extrabold mt-4">
              Payment Successful 🎉
            </h1>

            <p className="text-gray-500 mt-2 text-lg">
              Funds are secured in escrow until job confirmation.
            </p>

          </motion.div>

          <div className="grid lg:grid-cols-3 gap-10">

            {/* RECEIPT */}
            <motion.div
              initial={{ y:40, opacity:0 }}
              animate={{ y:0, opacity:1 }}
              className="lg:col-span-2 bg-white/80 backdrop-blur-xl
              rounded-3xl shadow-2xl p-10 space-y-6">

              <div className="flex justify-between">
                <h2 className="text-2xl font-bold">Payment Receipt</h2>

                <span className="bg-green-100 text-green-700
                px-4 py-1 rounded-full text-sm font-semibold">
                  SUCCESS
                </span>
              </div>

              <Row icon={<IndianRupee/>}
                label="Amount Paid"
                value={`₹ ${task.amountPaid || task.reward}`} />

              <Row icon={<User/>}
                label="Technician"
                value={task.assignedTo?.name} />

              <Row icon={<MapPin/>}
                label="Location"
                value={task.location} />

              <Row icon={<Clock/>}
                label="Time"
                value={new Date().toLocaleString()} />

              <Row icon={<ShieldCheck/>}
                label="Escrow"
                value="Protection Enabled" />

              <div className="flex gap-4 pt-4 flex-wrap">

                <button
                  onClick={downloadReceipt}
                  className="flex items-center gap-2
                  bg-indigo-600 text-white px-6 py-3
                  rounded-xl shadow hover:scale-105 transition">
                  <Download size={18}/> Download
                </button>

                <button
                  onClick={copyTxn}
                  className="flex items-center gap-2
                  border px-6 py-3 rounded-xl hover:bg-gray-50">
                  <Copy size={18}/> Copy Txn ID
                </button>

                <button
                  onClick={() => navigator.share?.({
                    title:"Payment Receipt",
                    text:`Paid ₹${task.amountPaid}`,
                    url:window.location.href
                  })}
                  className="flex items-center gap-2
                  border px-6 py-3 rounded-xl hover:bg-gray-50">
                  <Share2 size={18}/> Share
                </button>

              </div>

            </motion.div>

            {/* SIDE PANEL */}
            <motion.div
              initial={{ x:40, opacity:0 }}
              animate={{ x:0, opacity:1 }}
              className="bg-gradient-to-br from-indigo-600 to-purple-600
              text-white rounded-3xl shadow-2xl p-8 space-y-6">

              <h3 className="text-2xl font-bold">Next Steps</h3>

              <ul className="space-y-3 text-sm opacity-90">
                <li>✅ Technician notified</li>
                <li>⭐ You can rate service</li>
                <li>💰 Payment stored safely</li>
                <li>💬 Support anytime</li>
              </ul>

              <button
                onClick={() => navigate(`/user/rate/${taskId}`)}
                className="w-full bg-white text-indigo-700
                font-semibold py-3 rounded-xl hover:scale-105 transition">
                Rate Technician ⭐
              </button>

              <p className="text-xs text-center opacity-70">
                Redirecting in {seconds}s...
              </p>

            </motion.div>

          </div>

        </div>

      </div>

    </PageWrapper>
  );
}

function Row({ icon, label, value }) {
  return (
    <div className="flex justify-between items-center border-b pb-4">
      <div className="flex items-center gap-3 text-gray-600">
        {icon}{label}
      </div>
      <div className="font-semibold">{value}</div>
    </div>
  );
}