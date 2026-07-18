const mongoose = require("mongoose");

const quoteSchema = new mongoose.Schema(
{
  technician:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User",
    required:true
  },

  price:{
    type:Number,
    required:true
  },

  message:{
    type:String,
    default:null
  },

  status:{
    type:String,
    enum:["Pending","Accepted","Rejected","Expired"],
    default:"Pending"
  },

  submittedAt:{
    type:Date,
    default:Date.now
  }
},
{ _id:true }
);

const taskSchema = new mongoose.Schema(
{
  title:{ type:String, required:true },
  description:{ type:String, required:true },

  category:{ type:String, default:"general" },
  subCategory:{ type:String, default:null },

  location:{ type:String, required:true },

  addressDetails:{
    houseNumber:{ type:String, default:null },
    landmark:{ type:String, default:null },
    area:{ type:String, default:null },
    city:{ type:String, default:null },
    state:{ type:String, default:null },
    pincode:{ type:String, default:null }
  },

coordinates:{
  type:{
    type:String,
    enum:["Point"],
    default:"Point"
  },
  coordinates:{
    type:[Number],
    required:true,
    validate:{
      validator:function(value){
        return value.length === 2;
      },
      message:"Coordinates must contain longitude and latitude"
    }
  }
},

  attachments:{
    type:[String],
    default:[]
  },

  deadline:Date,

  preferredSlot:{
    type:String,
    enum:["Morning","Afternoon","Evening","Flexible"],
    default:"Flexible"
  },

  isFlexibleDate:{ type:Boolean, default:false },

  reward:{ type:Number, default:0 },
  negotiable:{ type:Boolean, default:true },

  /* ⭐ IMPORTANT → QUOTE BIDDING ENABLED */
  biddingEnabled:{ type:Boolean, default:true },

  /* ⭐ NEW → TECHNICIAN QUOTES ARRAY */
  quotes:{
    type:[quoteSchema],
    default:[]
  },

  /* ⭐ USER SELECTED QUOTE */
  selectedQuote:{
    technician:{
      type:mongoose.Schema.Types.ObjectId,
      ref:"User",
      default:null
    },
    price:{ type:Number, default:0 },
    message:{ type:String, default:null },
    selectedAt:{ type:Date, default:null }
  },

  minimumTechnicianRating:{ type:Number, default:0 },
  serviceFee:{ type:Number, default:0 },
  technicianEarning:{ type:Number, default:0 },

  urgency:{
    type:String,
    enum:["Low","Medium","High"],
    default:"Low"
  },

  priorityScore:{ type:Number, default:0 },

  status:{
  type:String,
  enum:[
    "Open",
    "Quote Selected",
    "Accepted",
    "On The Way",
    "In Progress",
    "Completed",
    "Payment Released",
    "Cancelled",
    "Disputed"
  ],
  default:"Open"
},

  paymentStatus:{
    type:String,
    enum:["Pending","Escrow","Released","Refunded"],
    default:"Pending"
  },

  stripePaymentIntentId:{ type:String, default:null },
  stripeClientSecret:{ type:String, default:null },
  amountPaid:{ type:Number, default:0 },
  platformCommission:{ type:Number, default:0 },
  paidAt:{ type:Date, default:null },

  postedBy:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User"
  },

  assignedTo:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User",
    default:null
  },

  timeline:{
    acceptedAt:Date,
    onTheWayAt:Date,
    startedAt:Date,
    completedAt:Date,
    cancelledAt:Date
  },

  workDurationMinutes:{ type:Number, default:0 },
  delayMinutes:{ type:Number, default:0 },
  etaMinutes:{ type:Number, default:0 },

  rating:{ type:Number, default:null },
  review:{ type:String, default:null },
  isRated:{ type:Boolean, default:false },

  requiredSkills:{ type:[String], default:[] },
  matchScore:{ type:Number, default:0 },

  liveTracking:{
    currentLat:Number,
    currentLng:Number,
    lastUpdated:Date
  },

  dispute:{
    isDisputed:{ type:Boolean, default:false },
    reason:{ type:String, default:null },
    raisedBy:{
      type:mongoose.Schema.Types.ObjectId,
      ref:"User",
      default:null
    },
    resolved:{ type:Boolean, default:false }
  },

  cancellationReason:{ type:String, default:null }

},
{ timestamps:true }
);

taskSchema.index({ coordinates:"2dsphere" });
taskSchema.index({ status:1 });
taskSchema.index({ assignedTo:1 });
taskSchema.index({ category:1 });
taskSchema.index({ createdAt:-1 });

module.exports = mongoose.model("Task", taskSchema);