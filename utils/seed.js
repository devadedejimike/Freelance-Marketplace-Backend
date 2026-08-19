const User = require("../models/User");

async function ensureAdminSeed() {
  const exists = await User.findOne({ role: "admin" });
  if (exists) return;
  await User.create({
    name: "Platform Admin",
    email: "admin@marketplace.com",
    password: "admin123456",
    role: "admin",
  });
  console.log("[seed] Admin account created -> admin@marketplace.com / admin123456");
}

module.exports = { ensureAdminSeed };
