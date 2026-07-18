const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    description: String,

    image: String,

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    // ================= PRICING =================
    basePrice: {
      type: Number,
      required: true,
    },

    weekendMultiplier: {
      type: Number,
      default: 1.1,
    },

    urgentCharge: {
      type: Number,
      default: 200,
    },

    eveningCharge: {
      type: Number,
      default: 50,
    },

    estimatedTime: {
      type: String,
    },

    // ================= SLOT CONTROL SYSTEM =================
    slotCapacity: {
      morning: {
        type: Number,
        default: 5,
      },
      afternoon: {
        type: Number,
        default: 5,
      },
      evening: {
        type: Number,
        default: 5,
      },
    },

    maxBookingsPerDay: {
      type: Number,
      default: 20,
    },

    // ================= STATUS =================
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Service", serviceSchema);