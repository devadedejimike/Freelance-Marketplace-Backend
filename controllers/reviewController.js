const Review = require("../models/Review");
const Job = require("../models/Job");
const Payment = require("../models/Payment");
const { AppError, asyncHandler } = require("../utils/errors");

exports.createReview = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) throw new AppError("Job not found", 404);

  let reviewee;
  if (req.user.role === "client") {
    if (String(job.client) !== String(req.user._id))
      throw new AppError("Not authorized", 403);
    if (!job.hiredFreelancer) throw new AppError("No freelancer to review", 400);
    reviewee = job.hiredFreelancer;
  } else if (req.user.role === "freelancer") {
    if (String(job.hiredFreelancer) !== String(req.user._id))
      throw new AppError("Not authorized", 403);
    reviewee = job.client;
  } else {
    throw new AppError("Admins cannot create reviews", 403);
  }

  const payment = await Payment.findOne({ job: job._id, status: "released" });
  if (!payment) throw new AppError("Payment must be released before reviewing", 400);

  const existing = await Review.findOne({ job: job._id, reviewer: req.user._id });
  if (existing) throw new AppError("You already reviewed this job", 409);

  const review = await Review.create({
    job: job._id,
    reviewer: req.user._id,
    reviewee,
    rating: req.body.rating,
    comment: req.body.comment,
  });
  await review.populate("reviewer", "name role");
  res.status(201).json({ review });
});

exports.listReviewsForJob = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ job: req.params.jobId })
    .populate("reviewer", "name role")
    .sort("-createdAt");
  res.json({ reviews });
});
