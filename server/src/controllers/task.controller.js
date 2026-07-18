const { sendNotification } = require("../utils/notificationService");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const Task = require("../models/Task.model");
const User = require("../models/User.model");

/* ================= HELPER: MATCH SCORE ================= */
const calculateMatchScore = (task, technician) => {
  let score = 0;

  const skillMatch =
    task.requiredSkills?.filter(skill =>
      technician.skills?.includes(skill)
    ).length || 0;

  score += skillMatch * 20;
  score += (technician.experience || 0) * 5;
  score += (technician.rating || 0) * 10;

  return Math.min(score, 100);
};

/* ================= CREATE TASK ================= */
exports.createTask = async (req, res) => {
  try {

    const {
      title,
      description,
      category,
      subCategory,
      location,
      addressDetails,
      deadline,
      preferredSlot,
      isFlexibleDate,
      reward,
      negotiable,
      biddingEnabled,
      minimumTechnicianRating,
      urgency,
      coordinates,
      attachments
    } = req.body;

    if (!title || !description || !location) {
      return res.status(400).json({
        message: "Title, description and location are required"
      });
    }

    const cleanCategory = category?.toLowerCase();
    const cleanSubCategory = subCategory?.toLowerCase() || null;

    let autoRequiredSkills = [];

    if (cleanSubCategory) autoRequiredSkills = [cleanSubCategory];
    else if (cleanCategory) autoRequiredSkills = [cleanCategory];

    let priorityScore = 0;
    if (urgency === "High") priorityScore += 50;
    if (reward > 1000) priorityScore += 20;
    if (biddingEnabled) priorityScore += 10;

    // ⭐ SETTINGS CHECK ADD HERE
const Settings = require("../models/Settings.model");

const settings = await Settings.findOne();

if (settings?.maxTasksPerUser) {

  const limit = Number(settings?.maxTasksPerUser || 0);

const activeTasks = await Task.countDocuments({
  postedBy: req.user._id,
  status: {
    $in: [
      "Open",
      "Quote Selected",
      "Accepted",
      "On The Way",
      "In Progress"
    ]
  }
});

console.log("ACTIVE:", activeTasks);
console.log("LIMIT:", limit);

if (limit > 0 && activeTasks >= limit) {
  return res.status(400).json({
    message: `Max ${limit} active tasks allowed`
  });
}
}

    const task = await Task.create({
      title,
      description,
      category: cleanCategory,
      subCategory: cleanSubCategory,
      location,
      addressDetails: addressDetails || {},
      deadline: deadline || null,
      preferredSlot: preferredSlot || "Flexible",
      isFlexibleDate: isFlexibleDate || false,
      reward: Number(reward) || 0,
      negotiable: negotiable ?? true,
      biddingEnabled: biddingEnabled ?? false,
      minimumTechnicianRating: minimumTechnicianRating || 0,
      urgency: urgency || "Low",
      requiredSkills: autoRequiredSkills,
      attachments: attachments || [],
      coordinates: coordinates || {
        type: "Point",
        coordinates: [0, 0]
      },
      priorityScore,
      postedBy: req.user._id,
      status: "Open"
    });
    const allTech = await User.find({ role: "technician" });

console.log("ALL TECH:", allTech.map(t => ({
  skills: t.skills,
  location: t.liveLocation
})));

    /* ⭐ Notify all technicians */
    /* ⭐ Notify ONLY matching technicians */
/* ⭐ FIND NEARBY MATCHING TECHNICIANS */

let technicians = await User.find({
  role: "technician",
  availability: "available",

  /* ⭐ SKILL MATCH (CASE INSENSITIVE) */
  skills: {
    $elemMatch: {
      $in: autoRequiredSkills.map(
        s => new RegExp(`^${s}$`, "i")
      )
    }
  },

  /* ⭐ RATING FILTER (ONLY IF PROVIDED) */
  ...(minimumTechnicianRating
    ? { rating: { $gte: minimumTechnicianRating } }
    : {}),

  /* ⭐ GEO RADIUS SEARCH */
  liveLocation: {
    $nearSphere: {
      $geometry: task.coordinates,
      $maxDistance: 20000   // 20 KM
    }
  }
});

console.log("TASK COORD:", task.coordinates);
console.log("FOUND TECH (20KM):", technicians.length);


/* ⭐ FALLBACK 1 → 40 KM SEARCH */
if (technicians.length === 0) {

  technicians = await User.find({
    role: "technician",
    availability: "available",
    skills: {
      $elemMatch: {
        $in: autoRequiredSkills.map(
          s => new RegExp(`^${s}$`, "i")
        )
      }
    },
    liveLocation: {
      $nearSphere: {
        $geometry: task.coordinates,
        $maxDistance: 40000
      }
    }
  });

  console.log("FOUND TECH (40KM):", technicians.length);
}


/* ⭐ FALLBACK 2 → SAME CITY SEARCH */
if (
  technicians.length === 0 &&
  task.addressDetails?.city &&
  task.addressDetails.city.trim() !== ""
) {

  technicians = await User.find({
  role: "technician",
  availability: "available",
  skills: {
    $elemMatch: {
      $in: autoRequiredSkills.map(
        s => new RegExp(`^${s}$`, "i")
      )
    }
  },
  "address.city": {
    $ne: "",
    $regex: new RegExp(`^${task.addressDetails.city}$`, "i")
  }
});

  console.log("FOUND TECH (CITY):", technicians.length);
}

/* ⭐ LAST FALLBACK → Same City */


/* ⭐ SEND NOTIFICATION */
for(const t of technicians){
  await sendNotification({
    userId: t._id,
    title: "📢 CommunityConnect",
    message: `New Job Posted: ${task.title}`,
    type: "task",
    relatedId: task._id
  });
}

    res.status(201).json({
      message: "Task created successfully",
      task
    });

  } catch (error) {
    console.log("CREATE TASK ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};


/* ================= GET MATCHING TASKS ================= */
exports.getMatchingTasks = async (req, res) => {
  try {

    const technician = await User.findById(req.user._id);

    if (!technician) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const cleanedSkills = technician.skills
      .map(skill => skill.trim().toLowerCase())
      .filter(Boolean);

    if (cleanedSkills.length === 0) {
      return res.json([]);
    }

    const openTasks = await Task.find({
  status: "Open",

  $or: [
    { subCategory: { $in: cleanedSkills } },
    { category: { $in: cleanedSkills } }
  ],

  coordinates: {
    $nearSphere: {
      $geometry: technician.liveLocation,
      $maxDistance: 20000   // 20 KM
    }
  }
})
      .populate("postedBy", "name")
      .populate("quotes.technician", "name rating")   // ⭐⭐⭐ MAIN FIX
      .populate("assignedTo", "name")
      .sort({ createdAt: -1 });

    const tasks = openTasks.map(task => {
      const matchScore = calculateMatchScore(task, technician);

      return {
        ...task.toObject(),
        matchScore
      };
    });

    res.json(tasks);

  } catch (err) {
    console.error("MATCHING ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};


/* ================= ACCEPT TASK ================= */
exports.acceptTask = async (req, res) => {
  try {

    const task = await Task.findById(req.params.id);

    if (!task)
      return res.status(404).json({ message: "Task not found" });

    if (task.status !== "Quote Selected")
      return res.status(400).json({ message: "Invalid status" });

    if (task.assignedTo.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not your task" });

    task.status = "Accepted";
    task.timeline.acceptedAt = new Date();

    await task.save();

    await sendNotification({
      userId: task.postedBy,
      title: "🚀 Technician Accepted",
      message: `Technician accepted task: ${task.title}`,
      type: "task",
      relatedId: task._id
    });

    global.io.emit("dashboardUpdate");

    res.json({ message: "Task accepted", task });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/* ================= START TASK ================= */
exports.startTask = async (req, res) => {
  try {

    const task = await Task.findById(req.params.id);

    if (!task)
      return res.status(404).json({ message: "Task not found" });

    if (
      task.status !== "Accepted" ||
      task.assignedTo.toString() !== req.user._id.toString()
    ) {
      return res.status(400).json({ message: "Invalid status" });
    }

    task.status = "In Progress";
    task.timeline.startedAt = new Date();

    await task.save();

    await sendNotification({
      userId: task.postedBy,
      title: "🛠 Work Started",
      message: `Work started on task: ${task.title}`,
      type: "task",
      relatedId: task._id
    });

    global.io.emit("dashboardUpdate");

    res.json({ message: "Task started", task });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/* ================= COMPLETE TASK ================= */
exports.completeTask = async (req, res) => {
  try {

    const task = await Task.findById(req.params.id);

    if (!task)
      return res.status(404).json({ message: "Task not found" });

    if (task.status !== "In Progress")
      return res.status(400).json({ message: "Task not started" });

    task.status = "Completed";
    task.paymentStatus = "Pending";
    task.timeline.completedAt = new Date();

    await task.save();

    await sendNotification({
      userId: task.postedBy,
      title: "🎉 Task Completed",
      message: `Task completed: ${task.title}`,
      type: "task",
      relatedId: task._id
    });

    global.io.emit("dashboardUpdate");
    res.json({ message: "Task completed", task });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/* ================= RATE TASK ================= */
exports.rateTask = async (req, res) => {
  try {

    // 🔥 SETTINGS CHECK (ADD THIS)
    const Settings = require("../models/Settings.model");
    const settings = await Settings.findOne();

    if (!settings?.enableReviews) {
      return res.status(403).json({
        message: "Reviews are disabled by admin"
      });
    }

    const { rating, review } = req.body;

    const task = await Task.findById(req.params.id)
      .populate("assignedTo");

    if (!task)
      return res.status(404).json({ message: "Task not found" });

    if (task.isRated)
      return res.status(400).json({ message: "Already rated" });

    // 🔥 OPTIONAL (BEST PRACTICE)
    if (task.status !== "Completed" && task.status !== "Payment Released") {
      return res.status(400).json({
        message: "Task not completed yet"
      });
    }

    task.rating = rating;
    task.review = review;
    task.isRated = true;

    await task.save();

    const technician = await User.findById(task.assignedTo._id);

    const totalReviews = technician.totalReviews + 1;

    technician.rating =
      ((technician.rating * technician.totalReviews) + rating)
      / totalReviews;

    technician.totalReviews = totalReviews;

    await technician.save();

    global.io.emit("dashboardUpdate");

    res.json({ message: "Task rated successfully" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ================= GET ALL TASKS ================= */
exports.getAllTasks = async (req, res) => {
  try {

    const tasks = await Task.find({
      postedBy: req.user._id   // ⭐ ONLY USER TASKS
    })
    .populate("postedBy", "name")
    .populate("assignedTo", "name")
    .sort({ createdAt: -1 });

    res.json(tasks);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/* ================= GET MY TASKS ================= */
exports.getMyTasks = async (req, res) => {
  try {

    const tasks = await Task.find({
      assignedTo: req.user._id,

      /* ⭐ ONLY THESE STATUS */
      status: {
        $in: ["Quote Selected", "Accepted", "In Progress"]
      }

    })
    .populate("postedBy", "name")
    .sort({ createdAt: -1 });

    res.json(tasks);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/* ================= GET SINGLE TASK ================= */
exports.getSingleTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("postedBy", "name")
      .populate("assignedTo", "name");

    if (!task)
      return res.status(404).json({ message: "Task not found" });

    res.json(task);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
/* ================= CREATE STRIPE PAYMENT INTENT ================= */
exports.createStripePaymentIntent = async (req, res) => {
  try {

    const task = await Task.findById(req.params.id);

    if (!task)
      return res.status(404).json({ message: "Task not found" });

    if (task.status !== "Completed")
      return res.status(400).json({
        message: "Task not completed yet"
      });

    if (task.paymentStatus !== "Pending")
      return res.status(400).json({
        message: "Payment already done"
      });

    /* ⭐ PLATFORM FEE CALCULATION */
    const platformFee = Math.round(task.reward * 0.05);
const totalAmount = task.reward + platformFee;

const paymentIntent = await stripe.paymentIntents.create({
  amount: Math.round(totalAmount * 100),
  currency: "inr",
  payment_method_types: ["card"],
  metadata: {
    taskId: task._id.toString(),
    serviceAmount: task.reward,
    platformFee,
    totalAmount
  }
});

/* ⭐ VERY IMPORTANT FIX */
task.stripePaymentIntentId = paymentIntent.id;
await task.save();

res.json({
  clientSecret: paymentIntent.client_secret,
  totalAmount
});


  } catch (error) {
    console.log("🔥 STRIPE ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};


/* ================= CONFIRM PAYMENT SUCCESS ================= */
exports.confirmStripePayment = async (req, res) => {
  try {

    const { paymentIntentId } = req.body;

const paymentIntent =
  await stripe.paymentIntents.retrieve(paymentIntentId);

if (!paymentIntent || paymentIntent.status !== "succeeded") {
  return res.status(400).json({
    message: "Payment not successful"
  });
}

/* ⭐ FINAL FIX */
const task = await Task.findOne({
  stripePaymentIntentId: paymentIntentId
});

if (!task)
  return res.status(404).json({ message: "Task not found" });

    const serviceAmount =
      Number(paymentIntent.metadata.serviceAmount) || task.reward;

    const platformFee =
      Number(paymentIntent.metadata.platformFee) ||
      Math.round(serviceAmount * 0.05);

    const totalPaid =
      Number(paymentIntent.metadata.totalAmount) ||
      serviceAmount + platformFee;

    const platformCommission =
      Math.round(serviceAmount * 0.10);

    const technicianAmount =
      serviceAmount - platformCommission;

    /* ⭐ IMPORTANT FIX */
    task.paymentStatus = "Released";
    task.status = "Payment Released";    // ⭐ keep completed

    task.amountPaid = totalPaid;
    task.platformFee = platformFee;
    task.platformCommission = platformCommission;

    task.technicianEarning = Number(technicianAmount || 0);  // ⭐ FIX FIELD

    task.paidAt = new Date();

    await task.save();

    /* ⭐ UPDATE TECHNICIAN */
    const technician = await User.findById(task.assignedTo);

    if (technician) {
      technician.totalEarnings += technicianAmount;
      technician.completedJobs += 1;     // ⭐ VERY IMPORTANT
      await technician.save();
    }

    global.io.emit("dashboardUpdate");

    res.json({
      message: "Payment released successfully",
      breakdown: {
        totalPaid,
        serviceAmount,
        platformFee,
        platformCommission,
        technicianAmount
      }
    });

  } catch (error) {
    console.log("🔥 CONFIRM PAYMENT ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};
/* =========================================================
   ⭐ TECHNICIAN SEND QUOTE
========================================================= */
/* =========================================================
   ⭐ TECHNICIAN SEND QUOTE
========================================================= */
exports.sendQuote = async (req, res) => {
  try {

    const { price, message } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task)
      return res.status(404).json({ message: "Task not found" });

    if (!task.biddingEnabled)
      return res.status(400).json({ message: "Bidding disabled for this task" });

    if (task.status !== "Open")
      return res.status(400).json({ message: "Task not open for quotes" });

    if (task.assignedTo?.toString() === req.user._id.toString())
      return res.status(400).json({ message: "You are already selected" });

    const alreadyQuoted = task.quotes.find(
      q => q.technician.toString() === req.user._id.toString()
    );

    if (alreadyQuoted)
      return res.status(400).json({ message: "Quote already sent" });

    if (!price || price <= 0)
      return res.status(400).json({ message: "Invalid quote price" });

    task.quotes.push({
      technician: req.user._id,
      price,
      message
    });

    await task.save();

    await sendNotification({
      userId: task.postedBy,
      title: "💰 New Quote Received",
      message: `A technician sent quote for task: ${task.title}`,
      type: "task",
      relatedId: task._id
    });

    global.io.emit("taskUpdated", task._id);

    res.json({ message: "Quote sent", task });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/* =========================================================
   ⭐ USER SELECT QUOTE (LOCK DEAL)
========================================================= */
exports.selectQuote = async (req, res) => {
  try {

    const { quoteId } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task)
      return res.status(404).json({ message: "Task not found" });

    if (task.postedBy.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    const selectedQuote = task.quotes.id(quoteId);

    if (!selectedQuote)
      return res.status(404).json({ message: "Quote not found" });

    task.quotes.forEach(q => {
      if (q._id.toString() === quoteId) q.status = "Accepted";
      else q.status = "Rejected";
    });

    task.selectedQuote = {
      technician: selectedQuote.technician,
      price: selectedQuote.price,
      message: selectedQuote.message,
      selectedAt: new Date()
    };

    task.assignedTo = selectedQuote.technician;
    task.reward = selectedQuote.price;
    task.status = "Quote Selected";

    await task.save();

    await sendNotification({
      userId: selectedQuote.technician,
      title: "✅ Quote Selected",
      message: `Your quote selected for task: ${task.title}`,
      type: "task",
      relatedId: task._id
    });

    global.io.emit("dashboardUpdate");

    res.json({ message: "Quote selected", task });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/* =========================================================
   ⭐ GET ALL QUOTES OF TASK
========================================================= */
exports.getTaskQuotes = async (req, res) => {
  try {

    const task = await Task.findById(req.params.id)
      .populate("quotes.technician", "name rating");

    if (!task)
      return res.status(404).json({ message: "Task not found" });

    res.json(task.quotes);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
/* ================= TECHNICIAN LIVE LOCATION UPDATE ================= */
exports.updateLiveLocation = async (req,res)=>{
  try{

    const { lat, lng } = req.body;

    const task = await Task.findById(req.params.id);

    if(!task){
      return res.status(404).json({message:"Task not found"});
    }

    task.liveTracking = {
      currentLat: lat,
      currentLng: lng,
      lastUpdated: new Date()
    };

    await task.save();

    // ⭐ SOCKET EMIT
    if(req.io){
  req.io.emit("technician-location", {
    taskId: task._id.toString(),
    lat,
    lng
  });
}

    res.json({ message:"Location updated" });

  }catch(err){
    res.status(500).json({ message: err.message });
  }
};
exports.getTechnicianHistory = async (req,res)=>{
  try{

    const techId = req.user._id;

    const tasks = await Task.find({
      assignedTo: techId,
      status: { $in: ["Completed", "Payment Released"] }
    })
    .populate("postedBy","name")
    .sort({ updatedAt: -1 });

    console.log("TECH ID:", techId);
    console.log("HISTORY TASKS:", tasks.length);

    res.json(tasks);

  }catch(err){
    console.log(err);
    res.status(500).json({message:"Error fetching history"});
  }
};