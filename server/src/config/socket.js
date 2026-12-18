import { Server as SocketServer } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";
import { Conversation } from "../models/conversation.model.js";

let io = null;
const onlineUserSockets = new Map();

function normalizeOrigin(origin) {
  return String(origin || "").trim().replace(/\/+$/, "");
}

function getAllowedSocketOrigins() {
  const configured = env.CORS_ORIGINS
    ? env.CORS_ORIGINS.split(",").map(normalizeOrigin).filter(Boolean)
    : [];

  return new Set([
    "https://hprolms.vercel.app",
    "http://localhost:5173",
    normalizeOrigin(env.CLIENT_URL),
    ...configured
  ]);
}

function addOnlineSocket(userId, socketId) {
  const key = String(userId);
  let sockets = onlineUserSockets.get(key);
  const wasOffline = !sockets || sockets.size === 0;
  if (!sockets) {
    sockets = new Set();
    onlineUserSockets.set(key, sockets);
  }
  sockets.add(socketId);
  return wasOffline;
}

function removeOnlineSocket(userId, socketId) {
  const key = String(userId);
  const sockets = onlineUserSockets.get(key);
  if (!sockets) return false;
  sockets.delete(socketId);
  if (sockets.size === 0) {
    onlineUserSockets.delete(key);
    return true;
  }
  return false;
}

export function getOnlineUserIds() {
  return Array.from(onlineUserSockets.keys());
}

export function initSocket(httpServer) {
  const allowedOrigins = getAllowedSocketOrigins();

  io = new SocketServer(httpServer, {
    cors: {
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(normalizeOrigin(origin))) {
          callback(null, true);
        } else {
          callback(new Error("Not allowed by Socket CORS"));
        }
      },
      credentials: true
    }
  });

  io.use((socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.replace("Bearer ", "");

    if (!token) {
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
      const key = String(userId);
      socket.join(`user:${key}`);
      const becameOnline = addOnlineSocket(key, socket.id);

      socket.emit("presence:list", getOnlineUserIds());
      if (becameOnline) {
        socket.broadcast.emit("presence:update", { userId: key, online: true });
      }
      logger.info(`User ${key} joined room user:${key}`);
    }

    socket.emit("connected", {
      socketId: socket.id,
      authenticated: Boolean(userId)
    });

    socket.on("conversation:join", async (conversationId) => {
      if (!userId || !conversationId) return;

      try {
        const isAllowed =
          socket.user?.role === "admin" ||
          Boolean(
            await Conversation.exists({
              _id: conversationId,
              participants: userId
            })
          );

        if (isAllowed) {
          socket.join(`conversation:${conversationId}`);
        }
      } catch {
        // Ignore invalid conversation IDs on socket join
      }
    });

    socket.on("conversation:leave", (conversationId) => {
      if (conversationId) {
        socket.leave(`conversation:${conversationId}`);
      }
    });

    socket.on("course:join", (courseId) => {
      if (userId && courseId) {
        socket.join(`course:${courseId}`);
      }
    });

    socket.on("course:leave", (courseId) => {
      if (courseId) {
        socket.leave(`course:${courseId}`);
      }
    });

    socket.on("typing:start", ({ conversationId, userName }) => {
      if (userId && conversationId) {
        socket.to(`conversation:${conversationId}`).emit("typing:start", {
          conversationId,
          userName: userName || "Someone",
          userId: String(userId)
        });
      }
    });

    socket.on("typing:stop", ({ conversationId }) => {
      if (userId && conversationId) {
        socket.to(`conversation:${conversationId}`).emit("typing:stop", {
          conversationId,
          userId: String(userId)
        });
      }
    });

    socket.on("disconnect", () => {
      if (userId) {
        const becameOffline = removeOnlineSocket(userId, socket.id);
        if (becameOffline) {
          socket.broadcast.emit("presence:update", {
            userId: String(userId),
            online: false
          });
        }
      }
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

export function emitToCourse(courseId, event, payload) {
  if (io && courseId) {
    io.to(`course:${courseId.toString()}`).emit(event, payload);
  }
}
