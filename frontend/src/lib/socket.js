import { io } from "socket.io-client";

export const connectSocket = (token) =>
  io(import.meta.env.VITE_SOCKET_URL || "http://localhost:4000", {
    auth: { token }
  });
