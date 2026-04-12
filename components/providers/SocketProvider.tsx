'use client';

/**
 * SocketProvider — client-only component that bootstraps real-time data.
 *
 * In development (no NEXT_PUBLIC_SOCKETIO_URL env var) it runs the mock
 * simulation (`mockSocketIO`).  In production it connects to the real
 * Socket.IO server and wires up event handlers.
 */

import { useEffect } from 'react';
import { startMockSocketIO, stopMockSocketIO } from '@/lib/api/mock/mockSocketIO';
import { connectSocket, disconnectSocket } from '@/lib/socketio/client';
import { setupSocketHandlers } from '@/lib/socketio/handlers';
import { useAuthStore } from '@/lib/stores/authStore';

// If NEXT_PUBLIC_SOCKETIO_URL is not set we run in mock mode.
const IS_MOCK_MODE =
  !process.env.NEXT_PUBLIC_SOCKETIO_URL ||
  process.env.NEXT_PUBLIC_SOCKETIO_URL.trim() === '';

interface SocketProviderProps {
  children: React.ReactNode;
}

export function SocketProvider({ children }: SocketProviderProps) {
  useEffect(() => {
    if (IS_MOCK_MODE) {
      startMockSocketIO();
      return () => stopMockSocketIO();
    }

    // --- Real Socket.IO mode ---
    const cleanupHandlers = setupSocketHandlers();
    const { token } = useAuthStore.getState();
    if (token) connectSocket(token);

    return () => {
      cleanupHandlers();
      disconnectSocket();
    };
  // Run once on mount — deps intentionally empty
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <>{children}</>;
}
