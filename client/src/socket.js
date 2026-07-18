import { io } from "socket.io-client";

const socket = io("http://localhost:5000", {
  withCredentials: true,
  reconnection: true
});

/* ⭐ MAKE GLOBAL FOR DEBUG */
window.socket = socket;

export const registerUserSocket = (userId) => {
  if (!userId) return;
  socket.emit("userOnline", userId);
};

export const joinTaskChat = (taskId) => {
  if (!taskId) return;
  socket.emit("joinRoom", `chat_${taskId}`);
};

export const leaveTaskChat = (taskId) => {
  if (!taskId) return;
  socket.emit("leaveRoom", `chat_${taskId}`);
};

export default socket;