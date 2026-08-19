const Job = require("../models/Job");
const Proposal = require("../models/Proposal");
const { AppError, asyncHandler } = require("../utils/errors");

exports.createJob = asyncHandler(async (req, res) => {
  const { title, description, budget, category, skillsRequired } = req.body;
  const job = await Job.create({
    client: req.user._id,
    title,
    description,
    budget,
    category,
    skillsRequired,
  });
  await job.populate("client", "name role profile.title");
  res.status(201).json({ job });
});

exports.listJobs = asyncHandler(async (req, res) => {
  const filter = { deletedByAdmin: false };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.category) filter.category = new RegExp(req.query.category, "i");
  if (req.query.search) filter.$text = { $search: req.query.search };
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, parseInt(req.query.limit) || 10);
  const skip = (page - 1) * limit;
  const [jobs, total] = await Promise.all([
    Job.find(filter).populate("client", "name").sort("-createdAt").skip(skip).limit(limit),
    Job.countDocuments(filter),
  ]);
  res.json({ jobs, total, page, pages: Math.ceil(total / limit) });
});

exports.getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate("client", "name role profile.title profile.avatar")
    .populate("hiredFreelancer", "name role profile.title");
  if (!job || job.deletedByAdmin) throw new AppError("Job not found", 404);
  res.json({ job });
});

exports.updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new AppError("Job not found", 404);
  if (String(job.client) !== String(req.user._id) && req.user.role !== "admin")
    throw new AppError("Not authorized", 403);
  if (job.status === "assigned")
    throw new AppError("Cannot edit a job that already has a hired freelancer", 400);

  const allowed = ["title", "description", "budget", "category", "skillsRequired", "status"];
  for (const k of allowed) if (k in req.body) job[k] = req.body[k];
  await job.save();
  await job.populate("client", "name role");
  res.json({ job });
});

exports.deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new AppError("Job not found", 404);
  if (String(job.client) !== String(req.user._id) && req.user.role !== "admin")
    throw new AppError("Not authorized", 403);
  if (job.status === "assigned")
    throw new AppError("Cannot delete a job with a hired freelancer", 400);
  await job.deleteOne();
  await Proposal.deleteMany({ job: job._id });
  res.json({ message: "Job deleted" });
});

exports.getMyJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ client: req.user._id, deletedByAdmin: false })
    .populate("hiredFreelancer", "name profile.title")
    .sort("-createdAt");
  res.json({ jobs });
});
