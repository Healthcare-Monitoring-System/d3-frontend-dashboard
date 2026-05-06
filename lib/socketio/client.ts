/**
 * Socket.IO client singleton — browser-only.
 * Uses autoConnect: false so the app controls when to connect.
 */

import type { Socket } from 'socket.io-client';

let _socket: Socket | null = null;

function createSocket(): Socket {
  // Dynamic import is avoided here because this module is only ever imported
  // inside 'use client' components or the SocketProvider (also 'use client').
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { io } = require('socket.io-client') as typeof import('socket.io-client');
  const socketUrl = process.env.NEXT_PUBLIC_SOCKETIO_URL?.trim();
  if (!socketUrl) {
    throw new Error('NEXT_PUBLIC_SOCKETIO_URL is not configured.');
  }
  return io(
    socketUrl,
    {
      autoConnect: false,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 10,
    },
  );
}

/** Returns the singleton socket instance (lazily created). */
export function getSocket(): Socket {
  if (typeof window === 'undefined') {
    throw new Error('getSocket() must only be called in the browser.');
  }
  if (!_socket) {
    _socket = createSocket();
  }
  return _socket;
}

/** Attach auth token and open the connection. */
export function connectSocket(token: string): void {
  const s = getSocket();
  s.auth = { token };
  s.connect();
}

/** Cleanly close the connection. */
export function disconnectSocket(): void {
  _socket?.disconnect();
}
