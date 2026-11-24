import { io } from "socket.io-client";

let socket = null;

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL
  ? import.meta.env.VITE_API_BASE_URL.replace(/\/api\/v1\/?$/, "")
  : "http://localhost:5000";

export function getSocket() {
  return socket;
}

export function connectSocket(token) {
  if (socket) {
    if (token) {
      socket.auth = { token };
      if (!socket.connected) {
        socket.connect();
      }
    }
    return socket;
  }

  socket = io(SOCKET_URL, {
    withCredentials: true,
    autoConnect: true,
    auth: { token }
  });

  socket.on("connect", () => {
    // Socket connected
  });

  socket.on("disconnect", () => {
    // Socket disconnected
  });

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
