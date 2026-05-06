'use client';

/**
 * SocketProvider — bootstraps real-time data via Socket.IO.
 *
 * Connects to the backend Socket.IO server (NEXT_PUBLIC_SOCKETIO_URL).
 * Default: http://localhost:4000
 *
 * - Patients: subscribes to their own patient:<id> room so they receive live vitals.
 * - Doctors:  subscribes to all rooms for patients in their patientStore so they
 *             receive live vitals for patients on their care team.
 */

import { useEffect, useRef } from 'react';
import { connectSocket, disconnectSocket, getSocket } from '@/lib/socketio/client';
import { setupSocketHandlers } from '@/lib/socketio/handlers';
import { useAuthStore } from '@/lib/stores/authStore';
import { useAlertStore } from '@/lib/stores/alertStore';
import { usePatientStore } from '@/lib/stores/patientStore';
import { apiClient } from '@/lib/api/client';

interface SocketProviderProps {
  children: React.ReactNode;
}

export function SocketProvider({ children }: SocketProviderProps) {
  const subscribedRooms = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Pre-load existing unacknowledged alerts on mount
    apiClient.getAlerts().then((alerts) => {
      useAlertStore.getState().setAlerts(alerts);
    }).catch(() => { /* non-fatal */ });

    // Connect Socket.IO and wire event handlers
    const cleanupHandlers = setupSocketHandlers();
    const { token, user } = useAuthStore.getState();
    if (token) connectSocket(token);

    // Subscribe to the correct rooms once the socket connects
    const socket = getSocket();

    const subscribeRooms = () => {
      const { user: currentUser } = useAuthStore.getState();
      if (!currentUser) return;

      if (currentUser.role === 'patient' && currentUser.domainId) {
        // Patient subscribes to their own room
        const room = currentUser.domainId;
        if (!subscribedRooms.current.has(room)) {
          socket.emit('subscribe:patient', room);
          subscribedRooms.current.add(room);
        }
      } else if (currentUser.role === 'doctor') {
        // Doctor subscribes to all their patients' rooms
        const patients = usePatientStore.getState().patients;
        patients.forEach((p) => {
          if (!subscribedRooms.current.has(p.id)) {
            socket.emit('subscribe:patient', p.id);
            subscribedRooms.current.add(p.id);
          }
        });
      }
    };

    socket.on('connect', subscribeRooms);
    // Also try immediately if already connected
    if (socket.connected) subscribeRooms();

    // Re-subscribe whenever patient list changes (doctor context)
    const unsubStore = usePatientStore.subscribe((state) => {
      if (!socket.connected) return;
      const { user: currentUser } = useAuthStore.getState();
      if (currentUser?.role !== 'doctor') return;
      state.patients.forEach((p) => {
        if (!subscribedRooms.current.has(p.id)) {
          socket.emit('subscribe:patient', p.id);
          subscribedRooms.current.add(p.id);
        }
      });
    });

    return () => {
      socket.off('connect', subscribeRooms);
      unsubStore();
      cleanupHandlers();
      disconnectSocket();
      subscribedRooms.current.clear();
    };

  // Run once on mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <>{children}</>;
}

