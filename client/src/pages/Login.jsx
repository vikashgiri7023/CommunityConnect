import { useState, useEffect } from "react";
import axios from "../utils/axiosConfig";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, User, Phone } from "lucide-react";
import toast from "react-hot-toast";

export default function Login() {
const [errorType, setErrorType] = useState("");
const [errorModal,setErrorModal] = useState(false);
const [errorMessage,setErrorMessage] = useState("");

const [showForgot, setShowForgot] = useState(false);
const [resetEmail, setResetEmail] = useState("");

const [loading, setLoading] = useState(false);
const [remember, setRemember] = useState(false);
const [isRegister, setIsRegister] = useState(false);

const [name, setName] = useState("");
const [phone, setPhone] = useState("");

const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [showPassword, setShowPassword] = useState(false);


useEffect(() => {
  const err = localStorage.getItem("accountError");
  const type = localStorage.getItem("accountErrorType"); // 🔥 NEW

  if (err) {
    setErrorMessage(err);
    setErrorType(type); // 🔥 IMPORTANT
    setErrorModal(true);

    localStorage.removeItem("accountError");
    localStorage.removeItem("accountErrorType"); // 🔥 CLEANUP
  }
}, []);

/* ================= LOGIN ================= */
const handleLogin = async (e) => {
  e.preventDefault();
  if (loading) return;

  try {
    setLoading(true);

    const res = await axios.post("/auth/login", {
      email,
      password,
    });

    // 🔥 ADD THIS (IMPORTANT)
    localStorage.removeItem("token");
localStorage.removeItem("user");
sessionStorage.removeItem("token");
sessionStorage.removeItem("user");

    const storage = remember ? localStorage : sessionStorage;

    storage.setItem("token", res.data.token);
    storage.setItem("user", JSON.stringify(res.data.user));

    toast.success("Login Successful 🚀");

    const role = res.data.user?.role?.toLowerCase();

    if (role === "admin") window.location.replace("/admin/dashboard");
    else if (role === "technician") window.location.replace("/technician/dashboard");
    else window.location.replace("/user/dashboard");

  } catch (err) {
    
  const message = err.response?.data?.message || "";
const type = err.response?.data?.type || "";

if (err.response?.status === 403) {
  setErrorMessage(message);
  setErrorType(type); // 🔥 NEW
  setErrorModal(true);
}
    else {
  toast.error(message || "Invalid credentials ❌");
}
  } finally {
    setLoading(false);
  }
};

/* ================= REGISTER ================= */
const handleRegister = async (e) => {
e.preventDefault();
if (loading) return;

try {
  setLoading(true);

  await axios.post("/auth/register", {
    name,
    email,
    password,
    phone
  });

  toast.success("Account Created 🎉 Now Login");

  setIsRegister(false);
  setName("");
  setPhone("");
  setEmail("");
  setPassword("");

} catch (err) {
  toast.error(err.response?.data?.message || "Register failed ❌");
} finally {
  setLoading(false);
}

};

/* ================= FORGOT PASSWORD ================= */
const handleForgot = async () => {
try {

  await axios.post("/auth/forgot-password", {
    email: resetEmail
  });

  toast.success("Reset link sent to your email 📩");

  setShowForgot(false);
  setResetEmail("");

} catch (err) {
  toast.error(err.response?.data?.message || "Error");
}
};

return (
  <div className="relative min-h-screen overflow-hidden bg-[#eef2ff] text-white">

    <div className="absolute -top-32 -left-32 w-[400px] h-[400px] bg-violet-300/30 blur-[120px] rounded-full" />
    <div className="absolute -bottom-32 -right-32 w-[400px] h-[400px] bg-pink-300/30 blur-[120px] rounded-full" />

    <div className="relative z-10 min-h-screen flex items-center justify-center px-6 py-10">
      <div className="grid lg:grid-cols-2 w-full max-w-7xl rounded-[40px] overflow-hidden border border-white/50 bg-white/60 backdrop-blur-2xl shadow-[0_30px_80px_rgba(99,102,241,0.15)]">

        <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#4f46e5] via-[#7c3aed] to-[#9333ea] border-r border-white/10 relative overflow-hidden">

          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 blur-[100px] rounded-full" />

          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/10 text-sm text-white/80 mb-8 backdrop-blur-xl">
              ✨ Trusted by 10,000+ local users
            </div>

            <h1 className="text-6xl font-black leading-tight text-white">
              Grow Your
              <span className="block bg-gradient-to-r from-blue-200 via-violet-200 to-pink-200 bg-clip-text text-transparent">
                Community Faster
              </span>
            </h1>

            <p className="mt-6 text-lg text-white/80 leading-relaxed max-w-xl">
              Connect users, technicians and admins in one premium hyper-local service platform with real-time updates and seamless workflows.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-10">
            <div className="rounded-3xl bg-white/10 border border-white/10 p-5 backdrop-blur-xl shadow-[0_10px_30px_rgba(255,255,255,0.08)]">
              <h3 className="text-3xl font-bold text-white">10K+</h3>
              <p className="text-sm text-white/70 mt-1">Active Users</p>
            </div>

            <div className="rounded-3xl bg-white/10 border border-white/10 p-5 backdrop-blur-xl shadow-[0_10px_30px_rgba(255,255,255,0.08)]">
              <h3 className="text-3xl font-bold text-white">500+</h3>
              <p className="text-sm text-white/70 mt-1">Technicians</p>
            </div>

            <div className="rounded-3xl bg-white/10 border border-white/10 p-5 backdrop-blur-xl shadow-[0_10px_30px_rgba(255,255,255,0.08)]">
              <h3 className="text-3xl font-bold text-white">99%</h3>
              <p className="text-sm text-white/70 mt-1">Satisfaction</p>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative bg-white/40 backdrop-blur-xl p-8 md:p-14"
        >
          <div className="max-w-lg mx-auto">

            <div className="mb-10 text-center">
              <h2 className="text-3xl md:text-4xl xl:text-5xl font-black whitespace-nowrap bg-gradient-to-r from-[#4f46e5] via-[#7c3aed] to-[#ec4899] bg-clip-text text-transparent">
                CommunityConnect
              </h2>

              <p className="text-gray-500 mt-3">
                Secure access to your workspace
              </p>
            </div>

            <div className="flex justify-center gap-2 mb-8 bg-[#eef2ff]/80 rounded-2xl p-2 border border-[#d9dff5] backdrop-blur-xl">
              <button
                onClick={() => setIsRegister(false)}
                className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
                  !isRegister
                    ? "bg-gradient-to-r from-[#4f46e5] to-[#9333ea] text-white shadow-[0_10px_30px_rgba(124,58,237,0.35)]"
                    : "text-gray-500"
                }`}
              >
                Login
              </button>

              <button
                onClick={() => setIsRegister(true)}
                className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
                  isRegister
                    ? "bg-gradient-to-r from-[#4f46e5] to-[#9333ea] text-white shadow-[0_10px_30px_rgba(124,58,237,0.35)]"
                    : "text-gray-500"
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={isRegister ? handleRegister : handleLogin}>

              {isRegister && (
                <>
                  <div className="relative mb-5">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      placeholder="Full Name"
                      className="w-full h-14 pl-12 pr-4 rounded-2xl bg-white border border-[#d9dff5] text-gray-800 placeholder:text-gray-400 outline-none focus:border-[#7c3aed] focus:ring-4 focus:ring-[#7c3aed]/20 transition-all hover:border-[#b8a8ff]"
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="relative mb-5">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      placeholder="Phone Number"
                      className="w-full h-14 pl-12 pr-4 rounded-2xl bg-white border border-[#d9dff5] text-gray-800 placeholder:text-gray-400 outline-none focus:border-[#7c3aed] focus:ring-4 focus:ring-[#7c3aed]/20 transition-all hover:border-[#b8a8ff]"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </>
              )}

              <div className="relative mb-5">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full h-14 pl-12 pr-4 rounded-2xl bg-white border border-[#d9dff5] text-gray-800 placeholder:text-gray-400 outline-none focus:border-[#7c3aed] focus:ring-4 focus:ring-[#7c3aed]/20 transition-all hover:border-[#b8a8ff]"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="relative mb-5">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className="w-full h-14 pl-12 pr-12 rounded-2xl bg-white border border-[#d9dff5] text-gray-800 placeholder:text-gray-400 outline-none focus:border-[#7c3aed] focus:ring-4 focus:ring-[#7c3aed]/20 transition-all hover:border-[#b8a8ff]"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#7c3aed]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {!isRegister && (
                <div className="flex items-center justify-between mb-6 text-sm text-gray-500">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={() => setRemember(!remember)}
                    />
                    Remember Me
                  </label>

                  <button
                    type="button"
                    className="text-[#4f46e5] hover:text-[#7c3aed]"
                    onClick={() => setShowForgot(true)}
                  >
                    Forgot Password?
                  </button>
                </div>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="relative overflow-hidden w-full h-14 rounded-2xl bg-gradient-to-r from-[#4f46e5] via-[#7c3aed] to-[#ec4899] font-semibold text-lg text-white shadow-[0_20px_60px_rgba(124,58,237,0.35)] hover:shadow-[0_20px_80px_rgba(236,72,153,0.35)] transition-all duration-300"
              >
                <span className="relative z-10">
                  {loading ? "Please wait..." : isRegister ? "Create Account" : "Login"}
                </span>
              </motion.button>
            </form>

                    </div>
        </motion.div>
      </div>
    </div>

  {errorModal && (
  <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4 bg-[rgba(15,23,42,0.55)]">

    <motion.div
      initial={{ opacity: 0, scale: 0.88, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="relative w-[92%] max-w-[520px] overflow-hidden rounded-[36px] border border-[#ffe2e2] bg-white shadow-[0_40px_120px_rgba(239,68,68,0.18)]"
    >

      <div className={`absolute inset-x-0 top-0 h-1.5 ${
        errorType === "DELETED"
          ? "bg-gradient-to-r from-rose-500 via-red-500 to-orange-400"
          : "bg-gradient-to-r from-red-500 via-rose-500 to-pink-500"
      }`} />

      <div className="px-8 pt-8 pb-7">

        <button
          onClick={() => setErrorModal(false)}
          className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full border border-[#f1f1f1] bg-[#fafafa] text-gray-400 transition hover:border-[#fecaca] hover:text-red-500"
        >
          ✕
        </button>

        <div className="text-center">

          <div className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[28px] border shadow-sm ${
            errorType === "DELETED"
              ? "border-red-100 bg-gradient-to-br from-red-50 to-rose-100"
              : "border-orange-100 bg-gradient-to-br from-orange-50 to-red-100"
          }`}>
            <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-white text-2xl shadow-lg ${
              errorType === "DELETED"
                ? "bg-gradient-to-r from-red-500 via-rose-500 to-pink-500"
                : "bg-gradient-to-r from-orange-500 via-red-500 to-rose-500"
            }`}>
              {errorType === "DELETED" ? "❌" : "🚫"}
            </div>
          </div>

          <h2 className={`text-4xl font-black tracking-tight bg-clip-text text-transparent ${
            errorType === "DELETED"
              ? "bg-gradient-to-r from-red-600 via-rose-500 to-pink-500"
              : "bg-gradient-to-r from-orange-500 via-red-500 to-rose-500"
          }`}>
            {errorType === "DELETED" ? "Account Deleted" : "Account Restricted"}
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-gray-500 px-6">
            Your account access has been restricted by admin. Please review the reason below or contact support for clarification.
          </p>
        </div>

        <div className="mt-8 rounded-3xl border border-[#ffe5e5] bg-gradient-to-br from-[#fff7f7] to-[#fffafa] p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Restriction Reason
            </p>

            <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${
              errorType === "DELETED"
                ? "bg-red-100 text-red-600"
                : "bg-orange-100 text-orange-600"
            }`}>
              {errorType === "DELETED" ? "DELETED" : "BLOCKED"}
            </span>
          </div>

          <p className="text-sm leading-relaxed font-semibold text-gray-700">
            {errorMessage}
          </p>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#eef2ff] bg-[#f8f9ff] px-4 py-4 text-sm text-gray-500">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] text-white shadow-md">
            🔒
          </div>

          <p className="leading-relaxed">
            If you believe this action is incorrect, you can contact support team and request a manual review of your account.
          </p>
        </div>

        <div className="mt-7 flex gap-3">
          <motion.button
            whileTap={{ scale: 0.97 }}
            whileHover={{ y: -2 }}
            onClick={() => window.location.href = "/support"}
            className="flex-1 h-14 rounded-2xl bg-gradient-to-r from-[#4f46e5] via-[#7c3aed] to-[#ec4899] text-white font-semibold shadow-[0_20px_50px_rgba(124,58,237,0.28)] transition-all duration-300 hover:shadow-[0_25px_60px_rgba(236,72,153,0.35)]"
          >
            Contact Support
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => setErrorModal(false)}
            className="h-14 px-6 rounded-2xl border border-[#e5e7eb] bg-[#f8f9ff] text-gray-600 font-semibold transition hover:border-[#d1d5db] hover:bg-[#f3f4f6]"
          >
            Close
          </motion.button>
        </div>

      </div>
    </motion.div>
  </div>
)}

    {showForgot && (
  <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-[rgba(15,23,42,0.45)]">

    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="relative w-[92%] max-w-[520px] overflow-hidden rounded-[36px] border border-[#e7e7ff] bg-white shadow-[0_40px_120px_rgba(99,102,241,0.18)]"
    >

      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#4f46e5] via-[#7c3aed] to-[#ec4899]" />

      <div className="px-8 pt-8 pb-7">

        <button
          onClick={() => setShowForgot(false)}
          className="absolute left-6 top-6 flex h-10 w-10 items-center justify-center rounded-full border border-[#e5e7eb] bg-[#f8f9ff] text-gray-500 transition hover:border-[#c4b5fd] hover:text-[#7c3aed]"
        >
          ←
        </button>

        <div className="mt-4 text-center">

          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-[#eef2ff] to-[#fdf2ff] border border-[#e7e7ff] shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-r from-[#4f46e5] via-[#7c3aed] to-[#ec4899] text-white text-lg shadow-lg">
              ✉️
            </div>
          </div>

          <h2 className="text-4xl font-black tracking-tight bg-gradient-to-r from-[#4f46e5] via-[#7c3aed] to-[#ec4899] bg-clip-text text-transparent">
            Forgot Password
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-gray-500 px-6">
            Enter your registered email address and we will send you a secure reset link instantly.
          </p>
        </div>

        <div className="mt-8">
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Registered Email
          </label>

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />

            <input
              type="email"
              placeholder="example@email.com"
              className="w-full h-14 rounded-2xl border border-[#d9dff5] bg-[#f8f9ff] pl-12 pr-4 text-gray-800 placeholder:text-gray-400 outline-none transition-all focus:border-[#7c3aed] focus:bg-white focus:ring-4 focus:ring-[#7c3aed]/15"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
            />
          </div>
        </div>

        <button
          onClick={handleForgot}
          className="mt-7 flex h-14 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#4f46e5] via-[#7c3aed] to-[#ec4899] text-base font-semibold text-white shadow-[0_20px_50px_rgba(124,58,237,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_25px_60px_rgba(236,72,153,0.35)]"
        >
          Send Reset Link
        </button>

        <div className="mt-5 rounded-2xl border border-[#eef2ff] bg-[#f8f9ff] px-4 py-3 text-center text-xs leading-relaxed text-gray-500">
          Reset link expires in limited time. Check spam folder if not received.
        </div>

      </div>
    </motion.div>
  </div>
)}

  </div>
);
}