/**
 * lib/api/client.ts — unified data access layer.
 *
 * All calls go to the backend REST API (Express + Prisma).
 * Set NEXT_PUBLIC_API_URL in .env.local to point at the backend server.
 * Default: http://localhost:4000
 */

import type { Patient } from '@/lib/types/patient';
import type { Device } from '@/lib/types/device';
import type { Doctor } from '@/lib/types/staff';
import type { LiveAlert } from '@/lib/stores/alertStore';
import type { VitalUpdate } from '@/lib/stores/vitalStore';
import {
  getPatients,
  getPatient,
} from '@/lib/api/backend/patientsApi';
import {
  getVitalsForPatient,
  getLatestVital as _getLatestVital,
} from '@/lib/api/backend/vitalsApi';
import {
  getAlerts,
  acknowledgeAlert as _acknowledgeAlert,
} from '@/lib/api/backend/alertsApi';
import { getDevices, getDevice } from '@/lib/api/backend/devicesApi';
import { getDoctors } from '@/lib/api/backend/doctorsApi';
import {
  getAdminDashboardMetrics,
  type AdminDashboardMetrics,
} from '@/lib/api/backend/adminApi';
import {
  getMessagesForPatient,
  getMyMessages,
  sendMessage,
  markMessageRead,
  markAllMessagesRead,
} from '@/lib/api/backend/messagesApi';
import type { Message } from '@/lib/stores/messageStore';
import { getPredictions } from '@/lib/api/backend/predictionsApi';
import type { PatientRisk } from '@/lib/types/risk';
import {
  getAlertThresholds,
  saveAlertThresholds,
  type AlertThresholds,
} from '@/lib/api/backend/settingsApi';

export const apiClient = {
  // Patients
  getPatients: (doctorId?: string, userId?: string): Promise<Patient[]> => getPatients(doctorId, userId),
  getPatient:  (id: string): Promise<Patient | null> => getPatient(id),

  // Vitals — history by patientId (backend resolves active device)
  getVitals: (patientId: string, limit?: number, start?: string, stop?: string): Promise<VitalUpdate[]> =>
    getVitalsForPatient(patientId, limit, start, stop),

  getLatestVital: (deviceId: string): Promise<VitalUpdate | null> =>
    _getLatestVital(deviceId),

  // Alerts
  getAlerts: (
    patientId?: string,
    doctorId?: string,
    userId?: string,
    acknowledged?: 'all' | 'true' | 'false',
  ): Promise<LiveAlert[]> => getAlerts(patientId, doctorId, userId, acknowledged),
  acknowledgeAlert: (id: string): Promise<void> => _acknowledgeAlert(id),

  // Devices
  getDevices: (organizationId?: string): Promise<Device[]>       => getDevices(organizationId),
  getDevice:  (deviceId: string): Promise<Device | null>          => getDevice(deviceId),

  // Doctors
  getDoctors: (): Promise<Doctor[]> => getDoctors(),

  // Admin
  getAdminDashboardMetrics: (orgId?: string): Promise<AdminDashboardMetrics> => getAdminDashboardMetrics(orgId),

  // Messages
  getMessagesForPatient: (patientId: string): Promise<Message[]> => getMessagesForPatient(patientId),
  getMyMessages: (patientId: string): Promise<Message[]> => getMyMessages(patientId),
  sendMessage: (patientId: string, note: string, doctorId: string): Promise<Message> => sendMessage(patientId, note, doctorId),
  markMessageRead: (id: string): Promise<void> => markMessageRead(id),
  markAllMessagesRead: (patientId: string): Promise<void> => markAllMessagesRead(patientId),

  // Predictions (ML risk levels)
  getPredictions: (patientIds: string[]): Promise<PatientRisk[]> => getPredictions(patientIds),

  // Settings
  getAlertThresholds: (): Promise<AlertThresholds> => getAlertThresholds(),
  saveAlertThresholds: (t: AlertThresholds): Promise<AlertThresholds> => saveAlertThresholds(t),
};
