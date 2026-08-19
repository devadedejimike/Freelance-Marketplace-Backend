const express = require("express");
const { body } = require("express-validator");
const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const ctrl = require("../controllers/paymentController");

const router = express.Router();

router.get("/mine", protect, ctrl.myPayments);

router.post(
  "/jobs/:jobId/fund",
  protect,
  authorize("client"),
  [body("amount").optional().isNumeric().custom((v) => v >= 1)],
  validate,
  ctrl.fundProject
);

router.post("/:id/release", protect, authorize("client"), ctrl.releasePayment);
router.post("/:id/deliver", protect, authorize("freelancer"), ctrl.markDelivered);
router.get("/jobs/:jobId", protect, ctrl.getPaymentForJob);

module.exports = router;
