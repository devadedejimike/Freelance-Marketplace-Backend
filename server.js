require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const { connectDB } = require("./config/db");
const { errorHandler, notFound } = require("./utils/errors");
const { ensureAdminSeed } = require("./utils/seed");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const jobRoutes = require("./routes/jobRoutes");
const proposalRoutes = require("./routes/proposalRoutes");
const proposalActionRoutes = require("./routes/proposalActionRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const messageRoutes = require("./routes/messageRoutes");
const adminRoutes = require("./routes/adminRoutes");
const setupSocket = require("./sockets/chatSocket");

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const server = http.createServer(app);
const io = setupSocket(server);

app.use((req, res, next) => {
  req.io = io;
  next();
});

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/jobs/:jobId/proposals", proposalRoutes);
app.use("/api/proposals", proposalActionRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

(async () => {
  try {
      await connectDB();
      await ensureAdminSeed();

      server.listen(PORT, () => {
          console.log(`Server running on http://localhost:${PORT}`);
      });

  } catch (err) {
      console.error(err);
      process.exit(1);
  }
})();