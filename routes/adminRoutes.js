const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const ctrl = require("../controllers/adminController");

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/dashboard", ctrl.dashboard);
router.get("/users", ctrl.listUsers);
router.post("/users/:id/suspend", ctrl.toggleSuspendUser);
router.delete("/jobs/:id", ctrl.adminDeleteJob);
router.get("/proposals", ctrl.adminListProposals);
router.get("/payments", ctrl.adminListPayments);
router.get("/reviews", ctrl.adminListReviews);
router.delete("/reviews/:id", ctrl.adminDeleteReview);

module.exports = router;
