import { useEffect, useState, useRef } from "react";
import axios from "../utils/axiosConfig";
import socket from "../socket";

import {
  Send,
  Image as ImageIcon,
  MessageCircle,
  X,
  Check,
  CheckCheck
} from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

export default function ChatBox({ taskId, hideButton }){

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [typing, setTyping] = useState(false);
  const [open, setOpen] = useState(!!taskId);
  const [room, setRoom] = useState(null);

  const endRef = useRef();

  const currentUser =
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(sessionStorage.getItem("user")) ||
    {};

  /* ================= LOAD TASK + CREATE PRIVATE ROOM ================= */

  useEffect(() => {

    if (!taskId || !open) return;

    const init = async () => {

      try {

        const res = await axios.get(`/tasks/${taskId}`);
        const task = res.data;

        if (!task.assignedTo) return;

        const userId =
          (task.postedBy?._id || task.postedBy)?.toString();

        const techId =
          (task.assignedTo?._id || task.assignedTo)?.toString();

        const privateRoom =
          `chat_${taskId}_${userId}_${techId}`;

        setRoom(privateRoom);

        socket.emit("joinRoom", privateRoom);

        loadChat();

      } catch (err) {
        console.log(err);
      }

    };

    const loadChat = async () => {
      try {
        const res = await axios.get(`/chat/${taskId}`);
        setMessages(Array.isArray(res.data) ? res.data : []);
      } catch {
        setMessages([]);
      }
    };

    init();

    socket.on("newMessage", (msg) => {
      if (msg.taskId !== taskId) return;
      setMessages(prev => [...prev, msg]);
    });

    socket.on("userTyping", (r) => {
      if (r === room) setTyping(true);
    });

    socket.on("userStopTyping", (r) => {
      if (r === room) setTyping(false);
    });

    return () => {
      if (room) socket.emit("leaveRoom", room);
      socket.off("newMessage");
      socket.off("userTyping");
      socket.off("userStopTyping");
    };

  }, [taskId, open]);

  /* ================= AUTO SCROLL ================= */

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* ================= SEND ================= */

  const sendMessage = async () => {

    if (!text.trim() && !image) return;

    try {

      const form = new FormData();
      form.append("taskId", taskId);
      form.append("text", text);

      if (image) form.append("image", image);

      await axios.post("/chat", form);

      setText("");
      setImage(null);

      socket.emit("stopTyping", room);

    } catch {
      toast.error("Send failed");
    }

  };

  return (
    <div className="fixed bottom-6 right-6 z-50">

      {!open && !hideButton && (
  <motion.button
          whileHover={{ scale: 1.1 }}
          onClick={() => setOpen(true)}
          className="p-5 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xl"
        >
          <MessageCircle />
        </motion.button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="w-[420px] h-full bg-white shadow-2xl flex flex-col"
          >

            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 flex justify-between">
              <h3>Private Chat</h3>
              <X className="cursor-pointer" onClick={() => setOpen(false)} />
            </div>

            <div className="flex-1 overflow-y-auto bg-[#efeae2] p-4 space-y-2">

              {messages.map(msg => {

                const own =
                  (msg.sender?._id || msg.sender) === currentUser._id;

                return (
                  <div
                    key={msg._id}
                    className={`flex ${own ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[75%] p-3 rounded-xl shadow ${
                        own ? "bg-[#d9fdd3]" : "bg-white"
                      }`}
                    >
                      <p>{msg.text}</p>

                      {msg.image &&
                        <img src={msg.image} className="rounded mt-2" />
                      }

                      <div className="text-[10px] text-right opacity-70 mt-1">
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit"
                        })}

                        {own &&
                          (msg.seen
                            ? <CheckCheck size={12}/>
                            : <Check size={12}/>)
                        }
                      </div>
                    </div>
                  </div>
                );

              })}

              {typing && <p className="text-xs">Typing...</p>}

              <div ref={endRef} />
            </div>

            <div className="flex gap-2 p-3 border-t bg-white">

              <label className="cursor-pointer">
                <ImageIcon />
                <input
                  type="file"
                  hidden
                  onChange={(e) => setImage(e.target.files[0])}
                />
              </label>

              <input
                value={text}
                onChange={(e)=>{
                  setText(e.target.value);
                  socket.emit("typing", room);
                }}
                onKeyDown={(e)=> e.key==="Enter" && sendMessage()}
                placeholder="Message..."
                className="flex-1 border rounded-full px-4 py-2 outline-none"
              />

              <button
                onClick={sendMessage}
                className="bg-indigo-600 text-white p-3 rounded-full"
              >
                <Send size={16}/>
              </button>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}