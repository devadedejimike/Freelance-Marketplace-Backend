const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    client: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
    description: { type: String, required: true, minlength: 20, maxlength: 5000 },
    budget: { type: Number, required: true, min: 5 },
    category: { type: String, default: "General", trim: true },
    skillsRequired: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["open", "assigned", "completed", "cancelled"],
      default: "open",
      index: true,
    },
    hiredFreelancer: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    deletedByAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

jobSchema.index({ title: "text", description: "text", category: "text" });

module.exports = mongoose.model("Job", jobSchema);
