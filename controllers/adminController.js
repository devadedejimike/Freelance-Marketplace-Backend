const User = require("../models/User");
const Job = require("../models/Job");
const Proposal = require("../models/Proposal");
const Payment = require("../models/Payment");
const Review = require("../models/Review");
const { AppError, asyncHandler } = require("../utils/errors");

exports.dashboard = asyncHandler(async (req, res) => {
  const [
    clients,
    freelancers,
    openJobs,
    assignedJobs,
    completedJobs,
    proposals,
    funded,
    released,
    payments,
  ] = await Promise.all([
    User.countDocuments({ role: "client" }),
    User.countDocuments({ role: "freelancer" }),
    Job.countDocuments({ status: "open", deletedByAdmin: false }),
    Job.countDocuments({ status: "assigned", deletedByAdmin: false }),
    Job.countDocuments({ status: "completed", deletedByAdmin: false }),
    Proposal.countDocuments(),
    Payment.countDocuments({ status: "funded" }),
    Payment.countDocuments({ status: "released" }),
    Payment.aggregate([
      { $group: { _id: "$status", total: { $sum: "$amount" }, count: { $sum: 1 } } },
    ]),
  ]);
  const totalVolume = payments.reduce((acc, p) => acc + p.total, 0);
  res.json({
    users: { clients, freelancers, total: clients + freelancers },
    jobs: { open: openJobs, assigned: assignedJobs, completed: completedJobs },
    proposals,
    payments: { funded, released, totalVolume, breakdown: payments },
  });
});

exports.listUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.search)
    filter.$or = [
      { name: { $regex: req.query.search, $options: "i" } },
      { email: { $regex: req.query.search, $options: "i" } },
    ];
  const users = await User.find(filter).select("-password").sort("-createdAt");
  res.json({ users });
});

exports.toggleSuspendUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError("User not found", 404);
  if (user.role === "admin") throw new AppError("Cannot suspend an admin", 400);
  user.isSuspended = !user.isSuspended;
  await user.save();
  res.json({ user: user.toSafeObject() });
});

exports.adminDeleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new AppError("Job not found", 404);
  job.deletedByAdmin = true;
  job.status = "cancelled";
  await job.save();
  res.json({ message: "Job removed by admin", job });
});

exports.adminListProposals = asyncHandler(async (req, res) => {
  const proposals = await Proposal.find()
    .populate("freelancer", "name email")
    .populate("job", "title client")
    .sort("-createdAt");
  res.json({ proposals });
});

exports.adminListPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find()
    .populate("job", "title")
    .populate("client", "name email")
    .populate("freelancer", "name email")
    .sort("-createdAt");
  res.json({ payments });
});

exports.adminDeleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError("Review not found", 404);
  await review.deleteOne();
  res.json({ message: "Review deleted" });
});

exports.adminListReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate("reviewer", "name email")
    .populate("reviewee", "name email")
    .populate("job", "title")
    .sort("-createdAt");
  res.json({ reviews });
});
