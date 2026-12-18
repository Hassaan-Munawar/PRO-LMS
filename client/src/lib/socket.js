import { useSyncExternalStore } from "react";
import { io } from "socket.io-client";

let socket = null;
let socketStatus = "disconnected"; // "disconnected" | "connecting" | "connected" | "unavailable"
let onlineUserIds = new Set();

const statusListeners = new Set();
const presenceListeners = new Set();

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.VITE_API_BASE_URL
    ? import.meta.env.VITE_API_BASE_URL.replace(/\/api\/v1\/?$/, "")
    : "http://localhost:5000");

function setStatus(nextStatus) {
  if (socketStatus === nextStatus) return;
  socketStatus = nextStatus;
  statusListeners.forEach((listener) => listener());
}

function setOnlineUsers(nextSet) {
  onlineUserIds = nextSet;
  presenceListeners.forEach((listener) => listener());
}

export function getSocket() {
  return socket;
}

export function getSocketStatus() {
  return socketStatus;
}

export function useSocketStatus() {
  return useSyncExternalStore(
    (listener) => {
      statusListeners.add(listener);
      return () => statusListeners.delete(listener);
    },
    () => socketStatus
  );
}

export function useOnlineUsers() {
  return useSyncExternalStore(
    (listener) => {
      presenceListeners.add(listener);
      return () => presenceListeners.delete(listener);
    },
    () => onlineUserIds
  );
}

export function connectSocket(token) {
  if (socket) {
    if (token) {
      socket.auth = { token };
      if (!socket.connected) {
        setStatus("connecting");
        socket.connect();
      }
    }
    return socket;
  }

  setStatus("connecting");

  socket = io(SOCKET_URL, {
    withCredentials: true,
    autoConnect: true,
    auth: { token },
    transports: ["websocket", "polling"],
    reconnectionAttempts: 5,
    reconnectionDelay: 2000
  });

  socket.on("connect", () => {
    setStatus("connected");
  });

  socket.on("disconnect", (reason) => {
    if (reason === "io client disconnect") {
      setStatus("disconnected");
      setOnlineUsers(new Set());
    } else {
      setStatus("connecting");
    }
  });

  socket.on("connect_error", () => {
    if (socket && !socket.active) {
      setStatus("unavailable");
    }
  });

  socket.io.on("reconnect_failed", () => {
    setStatus("unavailable");
  });

  socket.on("presence:list", (userIds) => {
    if (Array.isArray(userIds)) {
      setOnlineUsers(new Set(userIds.map(String)));
    }
  });

  socket.on("presence:update", ({ userId, online }) => {
    if (!userId) return;
    const next = new Set(onlineUserIds);
    if (online) {
      next.add(String(userId));
    } else {
      next.delete(String(userId));
    }
    setOnlineUsers(next);
  });

  return socket;
}

export function reconnectSocket() {
  if (socket && !socket.connected) {
    setStatus("connecting");
    socket.connect();
  }
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  setStatus("disconnected");
  setOnlineUsers(new Set());
}
