import { io } from 'socket.io-client';

let socket;
let warningLogged = false;
let currentUserId = null;

const socketOptions = {
  transports: ['websocket', 'polling'],
  reconnection: true,
  reconnectionAttempts: 3,
  timeout: 5000,
};

export const initSocket = (userId) => {
  if (socket && currentUserId === userId) {
    if (socket.disconnected) {
      socket.connect();
    }
    return socket;
  }

  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
  }

  currentUserId = userId;

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const socketUrl = apiUrl.replace(/\/api$/, '').replace(/\/$/, '') || 'http://localhost:5000';
  socket = io(socketUrl, socketOptions);

  socket.on('connect', () => {
    warningLogged = false;
    if (userId) {
      socket.emit('join', { userId });
    }
  });

  socket.on('connect_error', (error) => {
    if (!warningLogged) {
      console.warn('Socket connection unavailable:', error?.message || error);
      warningLogged = true;
    }
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
    currentUserId = null;
  }
};