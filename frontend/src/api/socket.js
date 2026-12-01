import { io } from 'socket.io-client';

const API_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined'
    ? window.location.port === '5173' || window.location.port === '3000'
      ? `${window.location.protocol}//${window.location.hostname}:1001`
      : ''
    : 'http://localhost:1001');

export function createGameSocket(token) {
  return io(API_URL, {
    transports: ['websocket'],
    autoConnect: false,
    auth: token ? { token } : {},
  });
}

export function createChatSocket(token) {
  return io(API_URL, {
    transports: ['websocket', 'polling'],
    autoConnect: true,
    auth: token ? { token } : {},
  });
}

