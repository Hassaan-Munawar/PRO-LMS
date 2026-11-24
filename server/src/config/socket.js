import { Server as SocketServer } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";

let io = null;

export function initSocket(httpServer) {
  io = new SocketServer(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true
    }
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace("Bearer ", "");
    if (!token) {
      // Allow unauthenticated connection or mark guest
      socket.user = null;
      return next();
    }

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET);
      socket.user = decoded;
      return next();
    } catch (err) {
      logger.warn(`Socket auth error: ${err.message}`);
      socket.user = null;
      return next();
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user?.sub || socket.user?.id;
    if (userId) {
      socket.join(`user:${userId}`);
      logger.info(`User ${userId} joined room user:${userId}`);
    }

    socket.emit("connected", {
      socketId: socket.id,
      authenticated: Boolean(userId)
    });

    socket.on("conversation:join", (conversationId) => {
      if (conversationId) {
        socket.join(`conversation:${conversationId}`);
      }
    });

    socket.on("conversation:leave", (conversationId) => {
      if (conversationId) {
        socket.leave(`conversation:${conversationId}`);
      }
    });

    socket.on("typing:start", ({ conversationId, userName }) => {
      if (conversationId) {
        socket.to(`conversation:${conversationId}`).emit("typing:start", {
          conversationId,
          userName: userName || "Someone",
          userId
        });
      }
    });

    socket.on("typing:stop", ({ conversationId }) => {
      if (conversationId) {
        socket.to(`conversation:${conversationId}`).emit("typing:stop", {
          conversationId,
          userId
        });
      }
    });

    socket.on("disconnect", () => {
      // Disconnected
    });
  });

  return io;
}

export function getIO() {
  return io;
}

export function emitToUser(userId, event, payload) {
  if (io && userId) {
    io.to(`user:${userId.toString()}`).emit(event, payload);
  }
}

export function emitToConversation(conversationId, event, payload) {
  if (io && conversationId) {
    io.to(`conversation:${conversationId.toString()}`).emit(event, payload);
  }
}
