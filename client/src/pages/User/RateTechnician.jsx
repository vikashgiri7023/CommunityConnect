import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../../utils/axiosConfig";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import {
  Star,
  Send,
  Smile,
  Frown,
  Meh,
  ThumbsUp,
  Award
} from "lucide-react";

import PageWrapper from "../../components/Common/PageWrapper";

export default function RateTechnician() {

  const { taskId } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(null);
  const [review, setReview] = useState("");
  const [loading, setLoading] = useState(false);
  const [tip, setTip] = useState(0);
  const [tags, setTags] = useState([]);
 

useEffect(() => {
  axios.get(`/tasks/${taskId}`)
    .then(res => setTask(res.data));
}, [taskId]);

if (!task) {
  return <div className="p-20 text-center">Loading...</div>;
}
  



  const toggleTag = (tag) => {
    if(tags.includes(tag)){
      setTags(tags.filter(t => t !== tag));
    }else{
      setTags([...tags, tag]);
    }
  };

  const submitRating = async () => {
    try {
      setLoading(true);

      await axios.post(`/tasks/${taskId}/rate`, {
        rating,
        review
      });

      toast.success("⭐ Rating Submitted");

      setTimeout(() => {
        navigate("/user/my-tasks");
      }, 1500);

    } catch (err) {
      toast.error(err.response?.data?.message || "Rating failed");
    } finally {
      setLoading(false);
    }
  };


  return (
    <PageWrapper>

      <div className="max-w-5xl mx-auto py-16">

        <motion.div
          initial={{ opacity:0, y:40 }}
          animate={{ opacity:1, y:0 }}
          className="bg-white/70 backdrop-blur-xl
          rounded-3xl shadow-2xl p-12 text-center space-y-10"
        >

          {/* TITLE */}
          <h1 className="text-4xl font-bold">
            How was your service?
          </h1>

          {/* TECHNICIAN CARD */}
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50
          rounded-2xl p-6">

            <p className="text-2xl font-semibold">
              {task.assignedTo?.name}
            </p>

            <p className="text-gray-500 text-sm">
              Completed Task: {task.title}
            </p>

          </div>

          {/* MOOD ICONS */}
          <div className="flex justify-center gap-6 text-gray-400">
            <Frown/>
            <Meh/>
            <Smile/>
            <ThumbsUp/>
            <Award/>
          </div>

          {/* STARS */}
          <div className="flex justify-center gap-5">

            {[1,2,3,4,5].map(num => (
              <motion.div
                key={num}
                whileHover={{ scale: 1.4 }}
                whileTap={{ scale: 0.9 }}
              >
                <Star
                  size={60}
                  onClick={() => setRating(num)}
                  onMouseEnter={() => setHover(num)}
                  onMouseLeave={() => setHover(null)}
                  className={`cursor-pointer transition
                  ${
                    num <= (hover || rating)
                      ? "text-yellow-400 fill-yellow-400 drop-shadow-lg"
                      : "text-gray-300"
                  }`}
                />
              </motion.div>
            ))}

          </div>

          {/* RATING TEXT */}
          <p className="text-indigo-600 font-semibold text-lg">
            {rating >=4 ? "Excellent 🔥" :
             rating ===3 ? "Good 🙂" :
             rating ===2 ? "Average 😐" :
             "Poor 😞"}
          </p>

          {/* TAGS */}
          <div className="flex flex-wrap justify-center gap-3">

            {[
              "On Time",
              "Polite",
              "Skilled",
              "Clean Work",
              "Professional",
              "Fast Service"
            ].map(tag => (

              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-4 py-2 rounded-full border transition
                ${
                  tags.includes(tag)
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "hover:bg-gray-100"
                }`}
              >
                {tag}
              </button>

            ))}

          </div>

          {/* TIP */}
          <div className="space-y-3">
            <p className="font-semibold">
              Give Tip 💰
            </p>

            <div className="flex justify-center gap-4">
              {[20,50,100].map(amount => (
                <button
                  key={amount}
                  onClick={() => setTip(amount)}
                  className={`px-5 py-2 rounded-xl border
                  ${
                    tip === amount
                      ? "bg-green-600 text-white border-green-600"
                      : "hover:bg-gray-100"
                  }`}
                >
                  ₹{amount}
                </button>
              ))}
            </div>
          </div>

          {/* REVIEW */}
          <textarea
            value={review}
            onChange={(e)=>setReview(e.target.value)}
            placeholder="Write detailed review..."
            className="w-full border rounded-2xl p-5 text-lg
            focus:ring-2 focus:ring-indigo-500 outline-none"
            rows={4}
          />

          {/* SUBMIT */}
          <button
            onClick={submitRating}
            disabled={loading}
            className="bg-gradient-to-r from-indigo-600 to-purple-600
            text-white px-12 py-4 rounded-2xl shadow-xl
            hover:scale-105 transition text-lg flex items-center gap-2
            mx-auto"
          >
            <Send size={20}/>
            {loading ? "Submitting..." : "Submit Rating"}
          </button>

        </motion.div>

      </div>

    </PageWrapper>
  );
}