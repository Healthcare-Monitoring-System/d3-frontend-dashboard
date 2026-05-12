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
import { useSocketStore } from '@/lib/stores/socketStore';

interface SocketProviderProps {
  children: React.ReactNode;
}

function isLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return host === 'localhost' || host === '127.0.0.1' || host === '::1';
}

function isIpAddress(hostname: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || hostname.includes(':');
}

function isBrowserReachableUrl(rawUrl: string | undefined): boolean {
  const value = rawUrl?.trim();
  if (!value || typeof window === 'undefined') return false;

  try {
    const url = new URL(value, window.location.origin);
    const pageHost = window.location.hostname.toLowerCase();
    const targetHost = url.hostname.toLowerCase();

    if (isLoopbackHost(targetHost)) {
      return isLoopbackHost(pageHost);
    }

    if (!targetHost.includes('.') && !isIpAddress(targetHost) && targetHost !== pageHost) {
      return false;
    }

    return ['http:', 'https:', 'ws:', 'wss:'].includes(url.protocol);
  } catch {
    return false;
  }
}

export function SocketProvider({ children }: SocketProviderProps) {
  const subscribedRooms = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Pre-load existing unacknowledged alerts on mount, scoped by role.
    const { user: currentUserForAlerts } = useAuthStore.getState();
    const role = currentUserForAlerts?.role;

    let alertPatientId: string | undefined;
    let alertDoctorId: string | undefined;
    let alertUserId: string | undefined;

    if (role === 'patient') {
      // Patient only sees their own alerts
      alertPatientId = currentUserForAlerts?.domainId;
      // If domainId not yet hydrated, skip — SocketProvider re-runs when store changes
      if (!alertPatientId) {
        // Don't fetch yet; the patient's domainId isn't available
      }
    } else if (role === 'doctor') {
      alertDoctorId = currentUserForAlerts?.domainId;
      alertUserId = (!alertDoctorId && currentUserForAlerts?.id && /^\d+$/.test(currentUserForAlerts.id))
        ? currentUserForAlerts.id : undefined;
    }
    // Admins / h_admin don't get alert preload (no popup needed)

    if (alertPatientId || alertDoctorId || alertUserId) {
      apiClient.getAlerts(alertPatientId, alertDoctorId, alertUserId).then((alerts) => {
        useAlertStore.getState().setAlerts(alerts);
      }).catch(() => { /* non-fatal */ });
    }

    if (!isBrowserReachableUrl(process.env.NEXT_PUBLIC_SOCKETIO_URL)) {
      useSocketStore.getState().setConnected(true);
      useSocketStore.getState().setReconnecting(false);
      return;
    }

    // Connect Socket.IO and wire event handlers
    const cleanupHandlers = setupSocketHandlers();
    const { token } = useAuthStore.getState();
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
        // Doctor subscribes to their own doctor room (for alert delivery regardless of page)
        if (currentUser.domainId && !subscribedRooms.current.has(`doctor:${currentUser.domainId}`)) {
          socket.emit('subscribe:doctor', currentUser.domainId);
          subscribedRooms.current.add(`doctor:${currentUser.domainId}`);
        }
        // Doctor also subscribes to all their patients' rooms (for live vitals)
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

    const rooms = subscribedRooms.current;

    return () => {
      socket.off('connect', subscribeRooms);
      unsubStore();
      cleanupHandlers();
      disconnectSocket();
      rooms.clear();
    };
  }, []);

  return <>{children}</>;
}
