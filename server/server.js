require("dotenv").config();

/* ================= DB ================= */
const connectDB = require("./src/config/db");
connectDB();

/* ================= EXPRESS ================= */
const app = require("./src/app");
require("./src/cron/autoCloseTasks");
const http = require("http");
const { Server } = require("socket.io");

const server = http.createServer(app);

/* ================= SOCKET ================= */

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ["websocket", "polling"], // 🔥 ADD THIS
  pingTimeout: 60000,                   // 🔥 ADD THIS
  pingInterval: 25000                   // 🔥 ADD THIS
});

/* ⭐ YAHAN ADD KARO */
app.use((req,res,next)=>{
  req.io = io;
  next();
});

global.io = io;

/* ================= ONLINE USERS ================= */

const onlineUsers = {};

io.on("connection", (socket) => {

  console.log("⚡ Connected:", socket.id);

  /* ================= USER ONLINE ================= */

socket.on("userOnline", (userId) => {

  if (!userId) return;

  onlineUsers[userId] = socket.id;

  /* ⭐ VERY IMPORTANT — join private room */
  socket.join(userId.toString());

  io.emit("onlineUsers", Object.keys(onlineUsers));

});

  /* ================= PRIVATE CHAT ROOM ================= */

  socket.on("joinRoom", (room) => {

    if (!room) return;

    socket.join(room);

    console.log("📦 Joined:", room);

  });

  socket.on("leaveRoom", (room) => {

    socket.leave(room);

  });

  /* ================= PRIVATE MESSAGE ================= */

  socket.on("sendPrivateMessage", ({ room, message }) => {

    if (!room || !message) return;

    io.to(room).emit("newMessage", message);

  });

  /* ================= TYPING ================= */

  socket.on("typing", (room) => {

    socket.to(room).emit("userTyping", room);

  });

  socket.on("stopTyping", (room) => {

    socket.to(room).emit("userStopTyping", room);

  });

  /* ================= LIVE TRACKING ================= */

socket.on("joinTracking", (taskId) => {
  socket.join(`tracking_${taskId}`);
});

socket.on("sendLiveLocation", ({ taskId, coordinates }) => {

  io.to(`tracking_${taskId}`).emit("techLocationUpdate", {
    taskId,
    lat: coordinates[0],
    lng: coordinates[1]
  });

}); // ✅ CLOSE

/* NEXT EVENTS */
socket.on("joinTaskRoom", (taskId) => {
  socket.join(`task_${taskId}`);
});

  /* ================= TASK REALTIME ================= */

  socket.on("joinTaskRoom", (taskId) => {

    socket.join(`task_${taskId}`);

  });

  global.emitTaskUpdate = (taskId, data) => {

    io.to(`task_${taskId}`).emit("taskUpdated", {
      taskId,
      ...data
    });

  };

  /* ================= DISCONNECT ================= */

  socket.on("disconnect", () => {

    console.log("❌ Disconnected:", socket.id);

    for (const id in onlineUsers) {
      if (onlineUsers[id] === socket.id) {
        delete onlineUsers[id];
        break;
      }
    }

    io.emit("onlineUsers", Object.keys(onlineUsers));

  });

});

/* ================= START ================= */

const PORT = process.env.PORT || 5000;

server.listen(PORT, () =>
  console.log("🚀 Server running on", PORT)
);