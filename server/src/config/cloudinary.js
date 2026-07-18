const cloudinary = require("cloudinary").v2;

/* ================= VALIDATE ENV ================= */
if (
  !process.env.CLOUD_NAME ||
  !process.env.CLOUD_API_KEY ||
  !process.env.CLOUD_API_SECRET
) {
  console.error("❌ Cloudinary ENV variables missing!");
  console.error("Check CLOUD_NAME, CLOUD_API_KEY, CLOUD_API_SECRET in .env");
  process.exit(1); // stop server if missing
}

/* ================= CONFIG ================= */
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

/* ================= EXPORT ================= */
module.exports = cloudinary;