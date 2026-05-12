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
import { useDeviceStore } from '@/lib/stores/deviceStore';
import { useAuthStore } from '@/lib/stores/authStore';
import { useMessageStore, type Message } from '@/lib/stores/messageStore';
import { useRiskStore } from '@/lib/stores/riskStore';
import type { PatientRisk } from '@/lib/types/risk';
import { playTestSound } from '@/lib/utils/sound';

/** Returns true if this user should see an alert for the given patientId. */
function isAlertRelevant(patientId: string | null | undefined): boolean {
  const { user } = useAuthStore.getState();
  if (!user) return false;
  // Admins see all alerts (no popup though — CriticalAlertBanner guards that)
  if (user.role === 'admin' || user.role === 'h_admin') return true;
  // Patient only sees alerts that belong to themselves
  if (user.role === 'patient') {
    return !!patientId && patientId === user.domainId;
  }
  // Doctor only sees alerts for patients on their care team (in their store)
  if (!patientId) return false;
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

    // Keep device store in sync: mark device online if it appears offline,
    // or refresh the store if the device isn't known yet (newly assigned).
    if (data.deviceId) {
      const { devices, markDeviceConnected, refreshIfUnknown } = useDeviceStore.getState();
      const device = devices.find((d) => d.id === data.deviceId);
      if (!device) {
        refreshIfUnknown(data.deviceId);
      } else if (device.status !== 'connected') {
        markDeviceConnected(data.deviceId);
      }
    }

    // Keep patient status in sync: if overallStatus changed, update patientStore
    if (data.patientId && data.overallStatus) {
      const { patients } = usePatientStore.getState();
      const patient = patients.find((p) => p.id === data.patientId);
      if (patient && patient.status !== data.overallStatus) {
        usePatientStore.setState((state) => ({
          patients: state.patients.map((p) =>
            p.id === data.patientId
              ? { ...p, status: data.overallStatus as 'normal' | 'warning' | 'critical' }
              : p,
          ),
        }));
      }
    }
  };

  const onAlert = (data: AlertPayload) => {
    if (!isAlertRelevant(data.patientId)) return;
    useAlertStore.getState().addAlert(data);
    if (data.severity === 'critical') {
      playTestSound(75);
    }
  };

  // critical-alert is emitted by the backend polling loop when overallStatus === 'critical'
  const onCriticalAlert = (data: { id: string; patientId: string; deviceId: string; severity?: string; alertType?: string; message: string; triggeredAt: string; acknowledged: boolean }) => {
    if (!isAlertRelevant(data.patientId)) return;
    const severity = (data.severity === 'warning' ? 'warning' : 'critical') as 'critical' | 'warning';
    useAlertStore.getState().insertAlert({
      id: data.id,
      patientId: data.patientId,
      patientName: '',
      message: data.message,
      severity,
      timestamp: new Date(data.triggeredAt),
      acknowledged: data.acknowledged,
    });
    playTestSound(75);
  };

  // Emitted by backend when PATCH /alerts/:id/acknowledge is called
  // so all subscribers (patient + assigned doctor) update in real-time
  const onAlertAcknowledged = (data: { id: string }) => {
    useAlertStore.getState().acknowledge(data.id);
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

  // Emitted every poll cycle with the latest ML risk predictions per patient
  const onRiskUpdate = (data: PatientRisk) => {
    useRiskStore.getState().setRisk(data);
  };

  socket.on('connect', onConnect);
  socket.on('disconnect', onDisconnect);
  socket.on('connect_error', onConnectError);
  socket.on('vital-update', onVitalUpdate);
  socket.on('alert', onAlert);
  socket.on('critical-alert', onCriticalAlert);
  socket.on('alert-acknowledged', onAlertAcknowledged);
  socket.on('new-message', onNewMessage);
  socket.on('risk-update', onRiskUpdate);

  return () => {
    socket.off('connect', onConnect);
    socket.off('disconnect', onDisconnect);
    socket.off('connect_error', onConnectError);
    socket.off('vital-update', onVitalUpdate);
    socket.off('alert', onAlert);
    socket.off('critical-alert', onCriticalAlert);
    socket.off('alert-acknowledged', onAlertAcknowledged);
    socket.off('new-message', onNewMessage);
    socket.off('risk-update', onRiskUpdate);
  };
}
