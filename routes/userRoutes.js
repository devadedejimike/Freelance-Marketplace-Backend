const express = require("express");
const { body } = require("express-validator");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const ctrl = require("../controllers/userController");

const router = express.Router();

router.put(
  "/profile",
  protect,
  [
    body("name").optional().trim().isLength({ min: 2, max: 60 }),
    body("bio").optional().isLength({ max: 1000 }),
    body("skills").optional().isArray(),
    body("hourlyRate").optional().isNumeric(),
    body("title").optional().isLength({ max: 100 }),
  ],
  validate,
  ctrl.updateProfile
);

router.get("/freelancers", ctrl.listFreelancers);
router.get("/:id", ctrl.getUser);

module.exports = router;
