const express = require("express");
const { body } = require("express-validator");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const ctrl = require("../controllers/reviewController");

const router = express.Router();

router.post(
  "/jobs/:jobId",
  protect,
  [
    body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be 1-5"),
    body("comment").optional().isLength({ max: 2000 }),
  ],
  validate,
  ctrl.createReview
);

router.get("/jobs/:jobId", ctrl.listReviewsForJob);

module.exports = router;
