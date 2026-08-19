const Message = require("../models/Message");
const Job = require("../models/Job");
const { makeConversationId } = require("../utils/conversation");
const { AppError, asyncHandler } = require("../utils/errors");

async function ensureContract(req) {
  const job = await Job.findById(req.params.jobId);
  if (!job) throw new AppError("Job not found", 404);
  const isClient = String(job.client) === String(req.user._id);
  const isFreelancer =
    job.hiredFreelancer && String(job.hiredFreelancer) === String(req.user._id);
  if (!isClient && !isFreelancer && req.user.role !== "admin")
    throw new AppError("Chat is only available for hired client and freelancer", 403);
  const otherUser = isClient ? job.hiredFreelancer : job.client;
  return { job, otherUser, isClient };
}

exports.getConversation = asyncHandler(async (req, res) => {
  const { job, otherUser } = await ensureContract(req);
  const conversationId = makeConversationId(req.user._id, otherUser);
  const messages = await Message.find({ conversationId })
    .populate("sender", "name role")
    .sort("createdAt");
  res.json({ messages, otherUser, job });
});

exports.sendMessage = asyncHandler(async (req, res) => {
  const { job, otherUser } = await ensureContract(req);
  const conversationId = makeConversationId(req.user._id, otherUser);
  const message = await Message.create({
    conversationId,
    sender: req.user._id,
    receiver: otherUser,
    text: req.body.text,
  });
  await message.populate("sender", "name role");
  req.io.to(conversationId).emit("message:received", {
    _id: message._id,
    conversationId,
    sender: message.sender,
    receiver: otherUser,
    text: message.text,
    createdAt: message.createdAt,
  });
  res.status(201).json({ message });
});

exports.getConversations = asyncHandler(async (req, res) => {
  const jobs =
    req.user.role === "client"
      ? await Job.find({ client: req.user._id, hiredFreelancer: { $ne: null } })
          .populate("hiredFreelancer", "name profile.title")
          .select("title hiredFreelancer status")
      : await Job.find({ hiredFreelancer: req.user._id })
          .populate("client", "name profile.title")
          .select("title client status");

  const conversations = await Promise.all(
    jobs.map(async (job) => {
      const otherUser = req.user.role === "client" ? job.hiredFreelancer : job.client;
      const conversationId = makeConversationId(req.user._id, otherUser);
      const lastMsg = await Message.findOne({ conversationId })
        .sort("-createdAt")
        .select("text createdAt");
      return { job, otherUser, conversationId, lastMessage: lastMsg };
    })
  );
  res.json({ conversations });
});
