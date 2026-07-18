const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
require("dotenv").config();

const app = express();

/* ================= SECURITY ================= */
app.use(helmet());

/* ================= BODY PARSER ================= */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

/* ================= CORS ================= */
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:3001"],
    credentials: true,
  })
);

/* ================= LOGGER ================= */
app.use(morgan("dev"));

/* ================= EMAIL RESET BASE URL ================= */
/* ⭐ FRONTEND RESET PAGE LINK BANANE KE LIYE */
app.use((req, res, next) => {
  req.frontendURL =
    process.env.FRONTEND_URL || "http://localhost:3000";
  next();
});

/* ================= ROUTES ================= */

// AUTH
app.use("/api/auth", require("./routes/auth.routes"));

// CATEGORY
app.use("/api/categories", require("./routes/category.routes"));

// SERVICES
app.use("/api/services", require("./routes/service.routes"));

// TASKS
app.use("/api/tasks", require("./routes/task.routes"));

// USER
app.use("/api/user", require("./routes/user.routes"));

// ADMIN
app.use("/api/admin", require("./routes/admin.routes"));


// ADMIN SETTINGS
app.use("/api/admin/settings", require("./routes/admin.settings.routes"));

// NOTIFICATIONS
app.use("/api/notifications", require("./routes/notification.routes"));

// CHAT
app.use("/api/chat", require("./routes/chat.routes"));

// TECHNICIAN REQUEST
app.use(
  "/api/technician-request",
  require("./routes/technician-request.routes")
);

// TECHNICIAN
app.use(
  "/api/technician",
  require("./routes/technician.routes")
);

/* ================= HEALTH CHECK ================= */
app.get("/", (req, res) => {
  res.json({
    message: "🚀 CommunityConnect API Running",
  });
});

/* ================= 404 HANDLER ================= */
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

/* ================= GLOBAL ERROR HANDLER ================= */
app.use((err, req, res, next) => {
  console.error("❌ Server Error:", err);

  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error",
  });
});

module.exports = app;