const TechnicianRequest = require("../models/TechnicianRequest.model");
const User = require("../models/User.model");

/* ================= APPLY ================= */
exports.applyTechnician = async (req, res) => {
  try {

    const {
      phone,
      address,
      skills,
      coreSkills,
      subSkills,
      experience,
      message,
      city,
      state,
      pincode,

      serviceRadius,
      chargesType,
      bio,
      availability,

      bankName,
      accountNumber,
      ifsc,

      idType,
      idNumber,
      profilePhoto,

      documents
    } = req.body;

    let finalSkills = [];

    if (Array.isArray(skills) && skills.length > 0) {
      finalSkills = skills;
    } else {
      finalSkills = [
        ...(Array.isArray(coreSkills) ? coreSkills : []),
        ...(Array.isArray(subSkills) ? subSkills : [])
      ];
    }

    if (!phone || !address || finalSkills.length === 0 || !experience) {
      return res.status(400).json({
        message: "All required fields must be filled",
      });
    }

    const existing = await TechnicianRequest.findOne({
      user: req.user._id,
      status: "Pending",
    });

    if (existing) {
      return res.status(400).json({
        message: "Application already pending",
      });
    }

    const request = await TechnicianRequest.create({
      user: req.user._id,
      phone,
      address,
      city,
      state,
      pincode,
      skills: finalSkills,
      experience,
      serviceRadius,
      chargesType,
      bio,
      availability,
      message,

      bankDetails: {
        bankName,
        accountNumber,
        ifsc
      },

      idType,
      idNumber,
      profilePhoto,

      documents: Array.isArray(documents)
        ? documents.map(doc => typeof doc === "string" ? doc : "")
        : [],
    });

    if (global.io) {
      global.io.emit("newTechnicianRequest");
    }

    res.status(201).json({
      message: "Application submitted successfully",
      request,
    });

  } catch (error) {
    console.error("APPLY ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};


/* ================= ADMIN: GET ALL ================= */
exports.getAllRequests = async (req, res) => {
  try {

    const requests = await TechnicianRequest.find()
      .populate("user")   // ⭐ FULL USER DATA (VERY IMPORTANT)
      .sort({ createdAt: -1 });

    res.json(requests);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/* ================= ADMIN: APPROVE ================= */
exports.approveRequest = async (req, res) => {
  try {

    const request = await TechnicianRequest.findById(req.params.id);

    if (!request)
      return res.status(404).json({ message: "Request not found" });

    if (request.status !== "Pending")
      return res.status(400).json({
        message: "Application already processed",
      });

    const user = await User.findById(request.user);

    /* ⭐ ROLE CHANGE */
    user.role = "technician";

    /* ⭐ INITIAL ANALYTICS SET */
    user.rating = 0;
    user.completedJobs = 0;
    user.totalEarnings = 0;
    user.availability = "available";

    await user.save();

    request.status = "Approved";
    await request.save();

    if (global.io) {
      global.io.emit("dashboardUpdate");
    }

    res.json({ message: "Technician approved" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/* ================= ADMIN: REJECT ================= */
exports.rejectRequest = async (req, res) => {
  try {

    const { reason, comment } = req.body;   // ⭐ RECEIVE FROM FRONTEND

    const request = await TechnicianRequest.findById(req.params.id);

    if (!request)
      return res.status(404).json({ message: "Request not found" });

    if (request.status !== "Pending")
      return res.status(400).json({
        message: "Application already processed",
      });

    /* ⭐ SAVE REJECT DETAILS */
    request.status = "Rejected";
    request.rejectReason = reason || "";
    request.rejectComment = comment || "";

    await request.save();

    if (global.io) {
      global.io.emit("dashboardUpdate");
    }

    res.json({ message: "Application rejected" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.getMyTechnicianStatus = async (req,res)=>{
  try{

    const request = await TechnicianRequest.findOne({
      user: req.user._id
    }).sort({createdAt:-1});

    if(!request){
      return res.json({status:"NOT_APPLIED"});
    }

    res.json({
      status: request.status,
      reason: request.rejectReason,
      comment: request.rejectComment,
      appliedAt: request.createdAt
    });

  }catch(err){
    res.status(500).json({message:err.message});
  }
};