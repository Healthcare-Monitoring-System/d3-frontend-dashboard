'use client';

/**
 * SocketProvider — bootstraps real-time data via Socket.IO.
 *
 * Connects to the backend Socket.IO server (NEXT_PUBLIC_SOCKETIO_URL).
 * Default: http://localhost:4000
 */

import { useEffect } from 'react';
import { connectSocket, disconnectSocket } from '@/lib/socketio/client';
import { setupSocketHandlers } from '@/lib/socketio/handlers';
import { useAuthStore } from '@/lib/stores/authStore';
import { useAlertStore } from '@/lib/stores/alertStore';
import { apiClient } from '@/lib/api/client';

interface SocketProviderProps {
  children: React.ReactNode;
}

export function SocketProvider({ children }: SocketProviderProps) {
  useEffect(() => {
    // Pre-load existing unacknowledged alerts on mount
    apiClient.getAlerts().then((alerts) => {
      useAlertStore.getState().setAlerts(alerts);
    }).catch(() => { /* non-fatal */ });

    // Connect Socket.IO and wire event handlers
    const cleanupHandlers = setupSocketHandlers();
    const { token } = useAuthStore.getState();
    if (token) connectSocket(token);

    return () => {
      cleanupHandlers();
      disconnectSocket();
    };

  // Run once on mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <>{children}</>;
}

