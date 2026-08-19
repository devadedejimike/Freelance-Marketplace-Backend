const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const { makeConversationId } = require("../utils/conversation");

function setupSocket(server) {
  const io = new Server(server, {
    cors: { origin: process.env.CLIENT_URL || "*", methods: ["GET", "POST"] },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Authentication required"));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = String(decoded.id);
      socket.userRole = decoded.role;
      next();
    } catch (e) {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(`user:${socket.userId}`);

    socket.on("conversation:join", ({ otherUserId }) => {
      const conversationId = makeConversationId(socket.userId, otherUserId);
      socket.join(conversationId);
    });

    socket.on("conversation:leave", ({ otherUserId }) => {
      const conversationId = makeConversationId(socket.userId, otherUserId);
      socket.leave(conversationId);
    });

    socket.on("typing", ({ otherUserId, isTyping }) => {
      io.to(`user:${otherUserId}`).emit("typing", {
        userId: socket.userId,
        isTyping,
      });
    });

    socket.on("disconnect", () => {});
  });

  return io;
}

module.exports = setupSocket;
