const mongoose = require("mongoose");

const technicianRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    phone: {
      type: String,
      required: true,
    },

    address: {
      type: String,
      required: true,
    },

    city: {
      type: String,
    },

    state: {
      type: String,
    },

    pincode: {
      type: String,
    },

    skills: {
      type: [String],
      required: true,
    },

    experience: {
      type: String,
      required: true,
    },

    serviceRadius: {
      type: String,
    },

    chargesType: {
      type: String,
      enum: ["per_visit", "per_hour"],
      default: "per_visit",
    },

    bio: {
      type: String,
    },

    availability: {
      type: String,
      enum: ["full_time", "part_time"],
      default: "full_time",
    },

    message: {
      type: String,
    },

    bankDetails: {
      bankName: {
        type: String,
      },
      accountNumber: {
        type: String,
      },
      ifsc: {
        type: String,
      },
      upi: {
        type: String,
      },
    },

    /* ⭐ ID Verification ⭐ */
    idType: {
      type: String,
      enum: ["Aadhar", "PAN", "Driving License", "Voter ID"],
    },

    idNumber: {
      type: String,
    },

    idProof: {
      type: String,
    },

    /* ⭐ Profile ⭐ */
    profilePhoto: {
      type: String,
    },

    documents: {
      type: [String],
      default: [],
    },

    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },

    rejectReason: {
      type: String,
      default: "",
    },

    rejectComment: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "TechnicianRequest",
  technicianRequestSchema
);