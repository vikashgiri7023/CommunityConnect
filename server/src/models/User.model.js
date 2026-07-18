const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
{
  name:{ type:String, required:true },

  email:{ type:String, required:true, unique:true, lowercase:true, trim:true },

  password:{ type:String },

  phone:{ type:String, unique:true, sparse:true },

  role:{
    type:String,
    enum:["user","admin","technician"],
    default:"user"
  },

  /* ================= PROFILE ================= */

  bio:{ type:String, default:"" },

  profileImage:{ type:String, default:null },

  /* ================= ADDRESS ================= */

  address:{
    defaultAddress:{ type:String, default:"" },
    city:{ type:String, default:"" },
    state:{ type:String, default:"" },
    pincode:{ type:String, default:"" }
  },

  /* ⭐ ADMIN PANEL QUICK FIELDS (VERY IMPORTANT) */
  city:{ type:String, default:"" },
  state:{ type:String, default:"" },

  /* ================= NOTIFICATIONS ================= */

  notifications:{
    taskUpdates:{ type:Boolean, default:true },
    promotions:{ type:Boolean, default:false },
    sms:{ type:Boolean, default:true }
  },

  /* ================= SECURITY ================= */

  twoFactorEnabled:{ type:Boolean, default:false },

  lastPasswordChange:{ type:Date },

  isDeleted:{ type:Boolean, default:false },

  /* ================= TECHNICIAN FIELDS ================= */

/* ================= TECHNICIAN FIELDS ================= */

skills:{ type:[String], default:[] },

experience:{ type:Number, default:0 },

serviceAreas:{ type:[String], default:[] },

availability:{
  type:String,
  enum:["available","busy","offline"],
  default:"available"
},

/* ⭐ NEW ADD THIS BELOW 👇 */

// ⭐ CHARGE TYPE
chargeType:{
  type:String,
  enum:["hourly","fixed",""], // ✅ ADD THIS
  default:""
},

// ⭐ SERVICE RADIUS (KM)
serviceRadius:{
  type:Number,
  default:0
},

// ⭐ VERIFICATION
idType:{
  type:String,
  default:""
},

idNumber:{
  type:String,
  default:""
},

documents:{
  type:[String],
  default:[]
},

  /* ⭐ ADMIN PANEL BOOLEAN */
  isAvailable:{ type:Boolean, default:true },

  liveLocation:{
    type:{ type:String, enum:["Point"], default:"Point" },
    coordinates:{ type:[Number], default:[0,0] }
  },

  rating:{ type:Number, default:0 },

  totalReviews:{ type:Number, default:0 },

  totalEarnings:{ type:Number, default:0 },

  completedJobs:{ type:Number, default:0 },

  /* ⭐ ADMIN PANEL FIELD */
  totalJobs:{ type:Number, default:0 },

  /* ================= WALLET ================= */

  walletBalance:{ type:Number, default:0 },

  pendingPayout:{ type:Number, default:0 },

  referralCode:{ type:String, unique:true, sparse:true },

  referredBy:{ type:mongoose.Schema.Types.ObjectId, ref:"User", default:null },

  /* ================= AUTH ================= */

  otp:String,
  otpExpires:Date,

  resetToken:{ type:String, index:true },
  resetTokenExpire:{ type:Date },

  isVerified:{ type:Boolean, default:false },

isBlocked:{ type:Boolean, default:false },

blockReason:{
  type:String,
  default:""
}

},
{ timestamps:true }
);

userSchema.index({ liveLocation:"2dsphere" });

module.exports = mongoose.model("User", userSchema);