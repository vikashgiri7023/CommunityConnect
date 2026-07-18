const mongoose = require("mongoose");

const connectDB = async () => {
  try {

    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log("✅ MongoDB Connected:", conn.connection.host);

    // ✅ DATABASE NAME CONFIRM KARNE KE LIYE ADD KIYA
    mongoose.connection.on("connected", () => {
      console.log("✅ Connected DB:", mongoose.connection.name);
    });

  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;