import { motion } from "framer-motion";
import { CheckCircle } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function TechnicianSuccess(){

  const navigate = useNavigate();

  useEffect(()=>{
    setTimeout(()=>{
      navigate("/user/dashboard");
    },4000);
  },[]);

  return(
    <div className="
      min-h-screen
      flex
      items-center
      justify-center
      bg-gradient-to-br
      from-indigo-100
      via-purple-100
      to-pink-100
    ">

      <motion.div
        initial={{scale:0}}
        animate={{scale:1}}
        transition={{type:"spring",stiffness:120}}
        className="
          bg-white
          p-16
          rounded-3xl
          shadow-2xl
          text-center
          max-w-lg
        "
      >

        <motion.div
          initial={{rotate:0}}
          animate={{rotate:360}}
          transition={{duration:0.8}}
        >
          <CheckCircle
            size={100}
            className="text-green-500 mx-auto mb-6"
          />
        </motion.div>

        <h2 className="text-3xl font-bold mb-4">
          Application Submitted 🎉
        </h2>

        <p className="text-gray-600">
          Your technician request has been sent to admin.
          <br/>
          You will be notified once approved.
        </p>

        <p className="text-sm text-gray-400 mt-6">
          Redirecting to dashboard...
        </p>

      </motion.div>

    </div>
  );
}