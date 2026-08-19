const User = require("../models/User");
const Review = require("../models/Review");
const { AppError, asyncHandler } = require("../utils/errors");

exports.updateProfile = asyncHandler(async (req, res) => {
  const allowed = ["bio", "skills", "hourlyRate", "title", "avatar", "location", "phone"];
  const update = {};
  for (const k of allowed) if (k in req.body) update[`profile.${k}`] = req.body[k];
  if (req.body.name) update.name = req.body.name;

  const user = await User.findByIdAndUpdate(req.user._id, { $set: update }, { new: true });
  res.json({ user: user.toSafeObject() });
});

exports.getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");
  if (!user) throw new AppError("User not found", 404);
  const reviews = await Review.find({ reviewee: user._id })
    .populate("reviewer", "name role")
    .populate("job", "title")
    .sort("-createdAt")
    .limit(20);
  res.json({ user: user.toSafeObject(), reviews });
});

exports.listFreelancers = asyncHandler(async (req, res) => {
  const q = { role: "freelancer", isSuspended: false };
  if (req.query.search) {
    q.$or = [
      { name: { $regex: req.query.search, $options: "i" } },
      { "profile.title": { $regex: req.query.search, $options: "i" } },
      { "profile.skills": { $regex: req.query.search, $options: "i" } },
    ];
  }
  const users = await User.find(q).select("-password").limit(50);
  res.json({ freelancers: users });
});
