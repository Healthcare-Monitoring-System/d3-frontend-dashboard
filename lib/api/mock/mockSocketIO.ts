/**
 * Mock Socket.IO — simulates a real-time server in development.
 *
 * Behaviour:
 *   • Seeds initial vitals for every mock patient on start.
 *   • Emits a vital-update every 2 s (round-robin across patients).
 *   • Emits a random alert every 15 s.
 *   • Sets socketStore.isConnected = true immediately on start.
 */

import { generateVitalReading, mockPatients } from '@/lib/api/mock/mockData';
import { useVitalStore } from '@/lib/stores/vitalStore';
import { useAlertStore } from '@/lib/stores/alertStore';
import { useSocketStore } from '@/lib/stores/socketStore';

const PATIENT_IDS = mockPatients.map((p) => p.id);

const ALERT_TEMPLATES: Array<{
  message: string;
  severity: 'critical' | 'warning' | 'info';
}> = [
  { message: 'Heart rate exceeded 120 bpm', severity: 'critical' },
  { message: 'SpO2 dropped below 92%', severity: 'critical' },
  { message: 'Temperature elevated above 38.5°C', severity: 'warning' },
  { message: 'SpO2 slightly below normal (94%)', severity: 'warning' },
  { message: 'Vitals stabilised after intervention', severity: 'info' },
  { message: 'Patient reporting discomfort — vitals checked', severity: 'warning' },
];

/** Seed alerts representing the last few hours of activity */
const SEED_ALERTS: Array<{
  patientIdx: number;
  message: string;
  severity: 'critical' | 'warning' | 'info';
}> = [
  { patientIdx: 0, message: 'Heart rate exceeded 130 bpm', severity: 'critical' },
  { patientIdx: 1, message: 'SpO2 dropped below 94%', severity: 'warning' },
  { patientIdx: 2, message: 'Temperature 37.9 °C — slightly elevated', severity: 'warning' },
  { patientIdx: 0, message: 'Vitals stabilised after intervention', severity: 'info' },
];

let vitalTimerId: ReturnType<typeof setInterval> | null = null;
let alertTimerId: ReturnType<typeof setInterval> | null = null;
let patientIndex = 0;

/** Start the mock simulation. Safe to call multiple times — idempotent. */
export function startMockSocketIO(): void {
  if (typeof window === 'undefined') return;
  if (vitalTimerId !== null) return; // already running

  const store = useSocketStore.getState();
  store.setMockMode(true);
  store.setConnected(true);

  // Seed initial vital readings for all patients
  PATIENT_IDS.forEach((id) => {
    useVitalStore.getState().updateVital(generateVitalReading(id));
  });

  // Seed initial alerts so the dashboard is not empty on first render
  SEED_ALERTS.forEach(({ patientIdx, message, severity }) => {
    const patient = mockPatients[patientIdx];
    if (patient) {
      useAlertStore.getState().addAlert({
        patientId: patient.id,
        patientName: patient.name,
        message,
        severity,
      });
    }
  });

  // Vital updates every 2 s — cycle through patients
  vitalTimerId = setInterval(() => {
    const patientId = PATIENT_IDS[patientIndex % PATIENT_IDS.length];
    useVitalStore.getState().updateVital(generateVitalReading(patientId));
    patientIndex++;
  }, 2_000);

  // Random alert every 15 s
  alertTimerId = setInterval(() => {
    const patient = mockPatients[Math.floor(Math.random() * mockPatients.length)];
    const template =
      ALERT_TEMPLATES[Math.floor(Math.random() * ALERT_TEMPLATES.length)];
    if (patient && template) {
      useAlertStore.getState().addAlert({
        patientId: patient.id,
        patientName: patient.name,
        message: template.message,
        severity: template.severity,
      });
    }
  }, 15_000);
}

/** Stop the mock simulation and mark as disconnected. */
export function stopMockSocketIO(): void {
  if (vitalTimerId !== null) {
    clearInterval(vitalTimerId);
    vitalTimerId = null;
  }
  if (alertTimerId !== null) {
    clearInterval(alertTimerId);
    alertTimerId = null;
  }
  patientIndex = 0;
  useSocketStore.getState().setConnected(false);
  useSocketStore.getState().setMockMode(false);
}
