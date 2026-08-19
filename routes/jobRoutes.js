const express = require("express");
const { body } = require("express-validator");
const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const ctrl = require("../controllers/jobController");

const router = express.Router();

router.get("/", ctrl.listJobs);
router.get("/mine", protect, authorize("client"), ctrl.getMyJobs);
router.get("/:id", ctrl.getJob);

router.post(
  "/",
  protect,
  authorize("client"),
  [
    body("title").trim().isLength({ min: 5, max: 120 }).withMessage("Title (5-120 chars) required"),
    body("description").isLength({ min: 20, max: 5000 }).withMessage("Description (20-5000 chars) required"),
    body("budget").isNumeric().withMessage("Budget must be a number").custom((v) => v >= 5).withMessage("Min budget $5"),
    body("category").optional().isLength({ max: 60 }),
    body("skillsRequired").optional().isArray(),
  ],
  validate,
  ctrl.createJob
);

router.put(
  "/:id",
  protect,
  [
    body("title").optional().trim().isLength({ min: 5, max: 120 }),
    body("description").optional().isLength({ min: 20, max: 5000 }),
    body("budget").optional().isNumeric().custom((v) => v >= 5),
  ],
  validate,
  ctrl.updateJob
);

router.delete("/:id", protect, ctrl.deleteJob);

module.exports = router;
