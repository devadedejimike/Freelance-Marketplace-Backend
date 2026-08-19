const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const ctrl = require("../controllers/proposalController");

const router = express.Router();

router.get("/mine", protect, authorize("freelancer"), ctrl.myProposals);
router.post("/:id/hire", protect, authorize("client"), ctrl.hireFreelancer);
router.post("/:id/reject", protect, authorize("client"), ctrl.rejectProposal);
router.delete("/:id", protect, authorize("freelancer"), ctrl.withdrawProposal);

module.exports = router;
