const User = require("../models/User");
const { generateToken } = require("../utils/token");
const { AppError, asyncHandler } = require("../utils/errors");

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (role === "admin") throw new AppError("Cannot self-register as admin", 403);
  const existing = await User.findOne({ email });
  if (existing) throw new AppError("Email already registered", 409);
  const user = await User.create({ name, email, password, role });
  res.status(201).json({ user: user.toSafeObject(), token: generateToken(user) });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password)))
    throw new AppError("Invalid email or password", 401);
  if (user.isSuspended) throw new AppError("Account suspended by admin", 403);
  res.json({ user: user.toSafeObject(), token: generateToken(user) });
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toSafeObject() });
});
