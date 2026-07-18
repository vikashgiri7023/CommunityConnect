import { useState } from "react";
import { useParams } from "react-router-dom";
import axios from "../utils/axiosConfig";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { Lock, Eye, EyeOff } from "lucide-react";

export default function ResetPassword() {

  const { token } = useParams();

  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const getStrength = () => {
    if (password.length > 8) return "Strong";
    if (password.length > 5) return "Medium";
    return "Weak";
  };

  const handleReset = async (e) => {
    e.preventDefault();

    if (!password) {
      return toast.error("Enter new password");
    }

    try {
      setLoading(true);

      await axios.post("/auth/reset-password", {
        token,
        password
      });

      toast.success("Password Changed Successfully 🎉");

      setTimeout(() => {
        window.location.replace("/");
      }, 1500);

    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        "Invalid or expired reset link"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="relative min-h-screen overflow-hidden bg-[#eef2ff]">

    <div className="absolute -top-32 -left-32 w-[400px] h-[400px] bg-violet-300/30 blur-[120px] rounded-full" />
    <div className="absolute -bottom-32 -right-32 w-[400px] h-[400px] bg-pink-300/30 blur-[120px] rounded-full" />

    <div className="relative z-10 min-h-screen flex items-center justify-center px-6 py-10">

      <div className="grid lg:grid-cols-2 w-full max-w-7xl rounded-[40px] overflow-hidden border border-white/50 bg-white/60 backdrop-blur-2xl shadow-[0_30px_80px_rgba(99,102,241,0.15)]">

        {/* LEFT PANEL */}
        <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#4f46e5] via-[#7c3aed] to-[#9333ea] relative overflow-hidden">

          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 blur-[100px] rounded-full" />

          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/10 text-sm text-white/80 mb-8 backdrop-blur-xl">
              🔒 Secure Password Reset
            </div>

            <h1 className="text-6xl font-black leading-tight text-white">
              Reset Your
              <span className="block bg-gradient-to-r from-blue-200 via-violet-200 to-pink-200 bg-clip-text text-transparent">
                Password Securely
              </span>
            </h1>

            <p className="mt-6 text-lg text-white/80 leading-relaxed max-w-xl">
              Create a strong password to keep your account secure and continue exploring CommunityConnect safely.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-10">
            <div className="rounded-3xl bg-white/10 border border-white/10 p-5 backdrop-blur-xl shadow-[0_10px_30px_rgba(255,255,255,0.08)]">
              <h3 className="text-3xl font-bold text-white">256-bit</h3>
              <p className="text-sm text-white/70 mt-1">Encryption</p>
            </div>

            <div className="rounded-3xl bg-white/10 border border-white/10 p-5 backdrop-blur-xl shadow-[0_10px_30px_rgba(255,255,255,0.08)]">
              <h3 className="text-3xl font-bold text-white">100%</h3>
              <p className="text-sm text-white/70 mt-1">Secure Flow</p>
            </div>

            <div className="rounded-3xl bg-white/10 border border-white/10 p-5 backdrop-blur-xl shadow-[0_10px_30px_rgba(255,255,255,0.08)]">
              <h3 className="text-3xl font-bold text-white">24/7</h3>
              <p className="text-sm text-white/70 mt-1">Protection</p>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <motion.div
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative bg-white/40 backdrop-blur-xl p-8 md:p-14"
        >
          <div className="max-w-lg mx-auto">

            <div className="mb-10 text-center">
              <h2 className="text-3xl md:text-4xl xl:text-5xl font-black whitespace-nowrap bg-gradient-to-r from-[#4f46e5] via-[#7c3aed] to-[#ec4899] bg-clip-text text-transparent">
                Reset Password
              </h2>

              <p className="text-gray-500 mt-3">
                Enter a new strong password for your account
              </p>
            </div>

            <form onSubmit={handleReset}>

              <div className="relative mb-4">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />

                <input
                  type={show ? "text" : "password"}
                  placeholder="Enter New Password"
                  className="w-full h-14 pl-12 pr-12 rounded-2xl bg-white border border-[#d9dff5] text-gray-800 placeholder:text-gray-400 outline-none focus:border-[#7c3aed] focus:ring-4 focus:ring-[#7c3aed]/20 transition-all hover:border-[#b8a8ff]"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#7c3aed]"
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {password && (
                <div className="mb-5">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-sm font-semibold text-gray-600">
                      Password Strength
                    </p>

                    <p
                      className={`text-sm font-bold ${
                        getStrength() === "Strong"
                          ? "text-green-600"
                          : getStrength() === "Medium"
                          ? "text-yellow-500"
                          : "text-red-500"
                      }`}
                    >
                      {getStrength()}
                    </p>
                  </div>

                  <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        getStrength() === "Strong"
                          ? "w-full bg-green-500"
                          : getStrength() === "Medium"
                          ? "w-2/3 bg-yellow-500"
                          : "w-1/3 bg-red-500"
                      }`}
                    />
                  </div>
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
                  {loading ? "Please wait..." : "Change Password"}
                </span>
              </motion.button>

            </form>

            <div className="mt-6 rounded-2xl bg-[#eef2ff]/80 border border-[#d9dff5] p-4 text-sm text-gray-500">
              🔒 This reset link is valid for a limited time only. Make sure to use a unique password that you do not use elsewhere.
            </div>

          </div>
        </motion.div>

      </div>

    </div>
  </div>
);
}