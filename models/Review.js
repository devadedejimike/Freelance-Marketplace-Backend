const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    reviewee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, maxlength: 2000, default: "" },
  },
  { timestamps: true }
);

reviewSchema.index({ job: 1, reviewer: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);
