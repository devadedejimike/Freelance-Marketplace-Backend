const Proposal = require("../models/Proposal");
const Job = require("../models/Job");
const { AppError, asyncHandler } = require("../utils/errors");

exports.submitProposal = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job || job.deletedByAdmin) throw new AppError("Job not found", 404);
  if (job.status !== "open") throw new AppError("This job is not open for proposals", 400);
  if (String(job.client) === String(req.user._id))
    throw new AppError("Cannot propose on your own job", 400);

  const existing = await Proposal.findOne({ job: job._id, freelancer: req.user._id });
  if (existing) throw new AppError("You already proposed on this job", 409);

  const proposal = await Proposal.create({
    job: job._id,
    freelancer: req.user._id,
    coverLetter: req.body.coverLetter,
    bidAmount: req.body.bidAmount,
    estimatedDays: req.body.estimatedDays,
  });
  await proposal.populate("freelancer", "name role profile.title profile.skills");
  res.status(201).json({ proposal });
});

exports.listProposalsForJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) throw new AppError("Job not found", 404);
  if (String(job.client) !== String(req.user._id) && req.user.role !== "admin")
    throw new AppError("Not authorized", 403);

  const proposals = await Proposal.find({ job: job._id })
    .populate("freelancer", "name role profile.title profile.skills profile.hourlyRate")
    .sort("-createdAt");
  res.json({ proposals, job });
});

exports.hireFreelancer = asyncHandler(async (req, res) => {
  const proposal = await Proposal.findById(req.params.id).populate("job");
  if (!proposal) throw new AppError("Proposal not found", 404);
  const job = proposal.job;
  if (String(job.client) !== String(req.user._id))
    throw new AppError("Not authorized", 403);
  if (job.status !== "open") throw new AppError("Job is no longer open", 400);

  job.hiredFreelancer = proposal.freelancer;
  job.status = "assigned";
  await job.save();

  proposal.status = "accepted";
  await proposal.save();

  await Proposal.updateMany(
    { job: job._id, _id: { $ne: proposal._id }, status: "pending" },
    { $set: { status: "rejected" } }
  );

  await job.populate("hiredFreelancer", "name profile.title");
  res.json({ job, proposal });
});

exports.rejectProposal = asyncHandler(async (req, res) => {
  const proposal = await Proposal.findById(req.params.id).populate("job");
  if (!proposal) throw new AppError("Proposal not found", 404);
  if (String(proposal.job.client) !== String(req.user._id))
    throw new AppError("Not authorized", 403);
  proposal.status = "rejected";
  await proposal.save();
  res.json({ proposal });
});

exports.myProposals = asyncHandler(async (req, res) => {
  const proposals = await Proposal.find({ freelancer: req.user._id })
    .populate({ path: "job", populate: { path: "client", select: "name profile.title" } })
    .sort("-createdAt");
  res.json({ proposals });
});

exports.withdrawProposal = asyncHandler(async (req, res) => {
  const proposal = await Proposal.findById(req.params.id);
  if (!proposal) throw new AppError("Proposal not found", 404);
  if (String(proposal.freelancer) !== String(req.user._id))
    throw new AppError("Not authorized", 403);
  if (proposal.status === "accepted")
    throw new AppError("Cannot withdraw an accepted proposal", 400);
  await proposal.deleteOne();
  res.json({ message: "Proposal withdrawn" });
});
