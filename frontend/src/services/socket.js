import { io } from "socket.io-client";

const SOCKET_BASE_URL = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_ROOT || "http://localhost:1337";

export function createPortalSocket(token) {
  return io(SOCKET_BASE_URL, {
    transports: ["websocket", "polling"],
    auth: {
      token,
    },
  });
}
