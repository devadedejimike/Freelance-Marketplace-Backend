const express = require("express");
const { body } = require("express-validator");
const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const ctrl = require("../controllers/proposalController");

const router = express.Router({ mergeParams: true });

router.post(
  "/",
  protect,
  authorize("freelancer"),
  [
    body("coverLetter").isLength({ min: 20, max: 3000 }).withMessage("Cover letter (20-3000 chars) required"),
    body("bidAmount").isNumeric().custom((v) => v >= 1).withMessage("Bid amount must be >= 1"),
    body("estimatedDays").optional().isNumeric().custom((v) => v >= 1),
  ],
  validate,
  ctrl.submitProposal
);

router.get("/", protect, ctrl.listProposalsForJob);

module.exports = router;
