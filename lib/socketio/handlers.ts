/**
 * Socket.IO event handlers — wires server events to Zustand stores.
 * Call setupSocketHandlers() once after connecting.
 * The returned cleanup function removes all listeners.
 */

import { getSocket } from '@/lib/socketio/client';
import { useVitalStore, type VitalUpdate } from '@/lib/stores/vitalStore';
import { useAlertStore, type AlertPayload } from '@/lib/stores/alertStore';
import { useSocketStore } from '@/lib/stores/socketStore';
import { usePatientStore } from '@/lib/stores/patientStore';
import { useAuthStore } from '@/lib/stores/authStore';
import { useMessageStore, type Message } from '@/lib/stores/messageStore';
import { playTestSound } from '@/lib/utils/sound';

/** Returns true if this user should see an alert for the given patientId. */
function isAlertRelevant(patientId: string | null | undefined): boolean {
  const { user } = useAuthStore.getState();
  if (!user || user.role !== 'doctor') return true; // admins/patients see everything
  if (!patientId) return false;
  // Doctor only sees alerts for patients currently in their store (already filtered by care_team)
  const patients = usePatientStore.getState().patients;
  return patients.some((p) => p.id === patientId);
}

export function setupSocketHandlers(): () => void {
  const socket = getSocket();

  const onConnect = () => {
    useSocketStore.getState().setConnected(true);
  };

  const onDisconnect = () => {
    useSocketStore.getState().setConnected(false);
    useSocketStore.getState().setReconnecting(true);
    // Stop "reconnecting" state if still offline after 10 s
    const timer = setTimeout(() => {
      if (!getSocket().connected) {
        useSocketStore.getState().setReconnecting(false);
      }
    }, 10_000);
    // Clear the timer when the socket reconnects
    socket.once('connect', () => clearTimeout(timer));
  };

  const onConnectError = () => {
    useSocketStore.getState().setConnected(false);
    useSocketStore.getState().setReconnecting(true);
  };

  const onVitalUpdate = (data: VitalUpdate) => {
    useVitalStore.getState().updateVital(data);
  };

  const onAlert = (data: AlertPayload) => {
    if (!isAlertRelevant(data.patientId)) return;
    useAlertStore.getState().addAlert(data);
    if (data.severity === 'critical') {
      playTestSound(75);
    }
  };

  // critical-alert is emitted by the backend polling loop when overallStatus === 'critical'
  const onCriticalAlert = (data: { id: string; patientId: string; deviceId: string; message: string; triggeredAt: string; acknowledged: boolean }) => {
    if (!isAlertRelevant(data.patientId)) return;
    useAlertStore.getState().insertAlert({
      id: data.id,
      patientId: data.patientId,
      patientName: '',
      message: data.message,
      severity: 'critical',
      timestamp: new Date(data.triggeredAt),
      acknowledged: data.acknowledged,
    });
    playTestSound(75);
  };

  const onNewMessage = (data: Message) => {
    const { user } = useAuthStore.getState();
    // Only patients should react to incoming messages
    if (user?.role !== 'patient') return;
    useMessageStore.getState().addMessage(data);
    // New messages from server are always unread — increment badge
    if (!data.isRead) {
      useMessageStore.getState().incrementUnread();
    }
  };

  socket.on('connect', onConnect);
  socket.on('disconnect', onDisconnect);
  socket.on('connect_error', onConnectError);
  socket.on('vital-update', onVitalUpdate);
  socket.on('alert', onAlert);
  socket.on('critical-alert', onCriticalAlert);
  socket.on('new-message', onNewMessage);

  return () => {
    socket.off('connect', onConnect);
    socket.off('disconnect', onDisconnect);
    socket.off('connect_error', onConnectError);
    socket.off('vital-update', onVitalUpdate);
    socket.off('alert', onAlert);
    socket.off('critical-alert', onCriticalAlert);
    socket.off('new-message', onNewMessage);
  };
}
