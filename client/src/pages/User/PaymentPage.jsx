import ChatBox from "../../components/ChatBox";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../../utils/axiosConfig";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  IndianRupee,
  Star,
  MapPin,
  Clock,
  CreditCard,
  BadgeCheck
} from "lucide-react";

import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements
} from "@stripe/react-stripe-js";

import PageWrapper from "../../components/Common/PageWrapper";

const stripePromise = loadStripe(
  "pk_test_51T9m7dF3qMCedxniwSi631O31JRpKYWELMEteG1gVWe0qLL5Vod4maYUDHkXVgqlgwq9Yht6WnlgUEU2LBcJAE5M005bNVlvIR"
);

export default function PaymentPage() {
  const { taskId } = useParams();
  const [task, setTask] = useState(null);
  const [processing, setProcessing] = useState(false);

  const fetchTask = async () => {
    const res = await axios.get(`/tasks/${taskId}`);
    setTask(res.data);
  };

  useEffect(() => {
    fetchTask();
  }, [taskId]);

  if (!task)
    return (
      <div className="h-screen flex items-center justify-center text-xl font-semibold">
        Loading Secure Payment...
      </div>
    );

  /* ⭐ PLATFORM FEE LOGIC */
  const platformFee = Math.round(task.reward * 0.05);
  const totalAmount = task.reward + platformFee;

  /* ⭐ FRONTEND PAYMENT GUARD */
  if (
    task.status !== "Completed" ||
    !task.assignedTo ||
    task.paymentStatus === "Released"
  ) {
    return (
      <div className="h-screen flex items-center justify-center text-xl">
        Payment not available yet
      </div>
    );
  }

  return (
    <PageWrapper>
      <div className="max-w-7xl mx-auto py-14 grid lg:grid-cols-3 gap-10">

        {/* LEFT */}
        <div className="lg:col-span-2 space-y-8">

          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white rounded-3xl shadow-2xl p-8 space-y-5"
          >
            <h2 className="text-2xl font-bold">Service Details</h2>

            <div className="flex justify-between">
              <span className="text-gray-500">Service</span>
              <span className="font-semibold">{task.title}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Technician</span>
              <span className="font-semibold flex items-center gap-2">
                {task.assignedTo?.name}
                <BadgeCheck className="text-green-500" size={18}/>
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Location</span>
              <span className="font-semibold flex items-center gap-2">
                <MapPin size={16}/> {task.location}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">ETA</span>
              <span className="font-semibold flex items-center gap-2">
                <Clock size={16}/> 30-60 mins
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 
            text-white rounded-3xl p-8 shadow-xl space-y-3"
          >
            <h3 className="text-xl font-bold">Why your payment is safe?</h3>

            <p className="opacity-90">
              Payment goes into secure escrow. Technician gets paid only after
              you confirm service completion.
            </p>

            <div className="flex gap-6 pt-3 text-sm">
              <span className="flex items-center gap-2">
                <ShieldCheck size={16}/> 100% Secure
              </span>
              <span className="flex items-center gap-2">
                <Star size={16}/> 10k+ Happy Customers
              </span>
              <span className="flex items-center gap-2">
                <CreditCard size={16}/> PCI Compliant
              </span>
            </div>
          </motion.div>
        </div>

        {/* RIGHT PAYMENT */}
        <motion.div
          initial={{ x: 60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="bg-white rounded-3xl shadow-2xl p-8 h-fit sticky top-24"
        >
          <h2 className="text-2xl font-bold mb-6">Pay Securely</h2>

          <div className="space-y-4 mb-6">

            <div className="flex justify-between">
              <span>Service Amount</span>
              <span className="flex items-center font-semibold">
                <IndianRupee size={16}/> {task.reward}
              </span>
            </div>

            <div className="flex justify-between text-gray-500">
              <span>Platform Fee</span>
              <span>₹ {platformFee}</span>
            </div>

            <div className="border-t pt-4 flex justify-between text-xl font-bold">
              <span>Total</span>
              <span className="text-indigo-600 flex items-center">
                <IndianRupee size={18}/> {totalAmount}
              </span>
            </div>

            <div className="bg-green-50 p-3 rounded-xl text-green-700 text-sm">
              Your payment will be held securely until you confirm service completion.
            </div>

          </div>

          <Elements stripe={stripePromise}>
            <CheckoutForm task={task} totalAmount={totalAmount}/>
          </Elements>

          <p className="text-xs text-gray-400 mt-4 text-center">
            🔒 Payments powered by Stripe
          </p>
        </motion.div>

      </div>
    </PageWrapper>
  );
}

/* ================= CHECKOUT ================= */

function CheckoutForm({ task, totalAmount }) {
 const stripe = useStripe();
const elements = useElements();
const navigate = useNavigate();

const [loading, setLoading] = useState(false);
const [processing, setProcessing] = useState(false);

  if (task.paymentStatus === "Released") {
    return <div className="text-green-600 font-bold">Payment Done ✅</div>;
  }

  const payNow = async () => {
  if (loading || processing) return;

  try {
    if (!stripe || !elements) return;

    setLoading(true);
    setProcessing(true);

    const res = await axios.post(
      `/tasks/${task._id}/create-payment-intent`
    );

    const clientSecret = res.data.clientSecret;

    // 🔥 FAKE REAL DELAY (UX IMPROVEMENT)
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const result = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: elements.getElement(CardElement)
      }
    });

    if (result.error) {
      toast.error(result.error.message);
      setLoading(false);
      setProcessing(false);
      return;
    }

    localStorage.setItem(
      "paymentIntentId",
      result.paymentIntent.id
    );

    toast.success("Payment Successful 🎉");

    // 🔥 DELAY BEFORE REDIRECT (REAL FEEL)
    setTimeout(() => {
      navigate(`/user/payment-success/${task._id}`);
    }, 1200);

  } catch (err) {
    toast.error("Payment Failed");
    setLoading(false);
    setProcessing(false);
  }
};

      

  return (
    <div className="space-y-5">
      <CardElement className="border p-4 rounded-xl shadow-sm"/>

      <button
        onClick={payNow}
        disabled={loading}
        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600
        text-white py-4 rounded-2xl shadow-xl hover:scale-105 transition
        text-lg font-semibold"
      >
        {loading ? "Processing..." : `Pay ₹${totalAmount}`}
      </button>
    </div>
  );
}