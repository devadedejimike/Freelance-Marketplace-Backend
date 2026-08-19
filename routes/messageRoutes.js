const express = require("express");
const { body } = require("express-validator");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const ctrl = require("../controllers/messageController");

const router = express.Router();

router.get("/conversations", protect, ctrl.getConversations);
router.get("/jobs/:jobId", protect, ctrl.getConversation);
router.post(
  "/jobs/:jobId",
  protect,
  [body("text").trim().isLength({ min: 1, max: 4000 }).withMessage("Message text required")],
  validate,
  ctrl.sendMessage
);

module.exports = router;
