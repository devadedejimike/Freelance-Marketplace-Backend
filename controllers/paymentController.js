const Payment = require("../models/Payment");
const Job = require("../models/Job");
const { AppError, asyncHandler } = require("../utils/errors");

exports.fundProject = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) throw new AppError("Job not found", 404);
  if (String(job.client) !== String(req.user._id))
    throw new AppError("Not authorized", 403);
  if (job.status !== "assigned")
    throw new AppError("Hire a freelancer before funding", 400);
  if (!job.hiredFreelancer) throw new AppError("No freelancer hired", 400);

  const existing = await Payment.findOne({ job: job._id });
  if (existing) throw new AppError("Project already funded", 400);

  const payment = await Payment.create({
    job: job._id,
    client: req.user._id,
    freelancer: job.hiredFreelancer,
    amount: req.body.amount || job.budget,
    status: "funded",
  });
  res.status(201).json({ payment });
});

exports.releasePayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id).populate("job");
  if (!payment) throw new AppError("Payment not found", 404);
  if (String(payment.client) !== String(req.user._id))
    throw new AppError("Not authorized", 403);
  if (payment.status !== "funded")
    throw new AppError("Only funded payments can be released", 400);
  if (!payment.workDelivered)
    throw new AppError("Work must be delivered before release", 400);

  payment.status = "released";
  payment.releasedAt = new Date();
  await payment.save();

  if (payment.job) {
    payment.job.status = "completed";
    await payment.job.save();
  }
  res.json({ payment });
});

exports.markDelivered = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id).populate("job");
  if (!payment) throw new AppError("Payment not found", 404);
  if (String(payment.freelancer) !== String(req.user._id))
    throw new AppError("Not authorized", 403);
  if (payment.status !== "funded")
    throw new AppError("Only funded projects can be marked delivered", 400);
  payment.workDelivered = true;
  payment.deliveredAt = new Date();
  await payment.save();
  res.json({ payment });
});

exports.getPaymentForJob = asyncHandler(async (req, res) => {
  const payment = await Payment.findOne({ job: req.params.jobId })
    .populate("job", "title")
    .populate("client", "name")
    .populate("freelancer", "name");
  if (!payment) return res.json({ payment: null });
  res.json({ payment });
});

exports.myPayments = asyncHandler(async (req, res) => {
  const filter =
    req.user.role === "client"
      ? { client: req.user._id }
      : { freelancer: req.user._id };
  const payments = await Payment.find(filter)
    .populate("job", "title")
    .populate("client", "name")
    .populate("freelancer", "name")
    .sort("-createdAt");
  res.json({ payments });
});
