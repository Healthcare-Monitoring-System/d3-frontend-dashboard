/**
 * lib/api/client.ts — unified data access layer
 *
 * When NEXT_PUBLIC_API_URL is set (D2 backend deployed):
 *   → All calls go to the D2 REST API. Works for web AND mobile.
 *
 * When NEXT_PUBLIC_API_URL is not set (local / Supabase-direct mode):
 *   → Calls go directly to Supabase. No backend server needed.
 *
 * Switching from direct Supabase to the D2 backend:
 *   Add `NEXT_PUBLIC_API_URL=https://your-d2-api.com/api` to .env.local
 *   and restart — no code changes required.
 */

import type { Patient } from '@/lib/types/patient';
import type { Device } from '@/lib/types/device';
import type { Doctor } from '@/lib/types/staff';
import type { LiveAlert } from '@/lib/stores/alertStore';
import type { VitalUpdate } from '@/lib/stores/vitalStore';

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');

// ── REST helpers (used when D2 backend is available) ──────────────────────

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `API error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// ── Lazy-loaded Supabase modules (tree-shaken in production w/ D2 backend) ─

async function supabasePatients() {
  return import('@/lib/api/supabase/patientsApi');
}
async function supabaseVitals() {
  return import('@/lib/api/supabase/vitalsApi');
}
async function supabaseAlerts() {
  return import('@/lib/api/supabase/alertsApi');
}
async function supabaseDevices() {
  return import('@/lib/api/supabase/devicesApi');
}
async function supabaseDoctors() {
  return import('@/lib/api/supabase/doctorsApi');
}

// ── Public API ─────────────────────────────────────────────────────────────

export const apiClient = {
  // Patients
  getPatients: (): Promise<Patient[]> =>
    API_URL
      ? apiFetch<Patient[]>('/patients')
      : supabasePatients().then((m) => m.getPatients()),

  getPatient: (id: string): Promise<Patient | null> =>
    API_URL
      ? apiFetch<Patient>(`/patients/${id}`)
      : supabasePatients().then((m) => m.getPatient(id)),

  // Vitals
  getVitals: (patientId: string, limit?: number): Promise<VitalUpdate[]> =>
    API_URL
      ? apiFetch<VitalUpdate[]>(`/patients/${patientId}/vitals${limit ? `?limit=${limit}` : ''}`)
      : supabaseVitals().then((m) => m.getVitals(patientId, limit)),

  getLatestVital: (patientId: string): Promise<VitalUpdate | null> =>
    API_URL
      ? apiFetch<VitalUpdate>(`/patients/${patientId}/vitals?limit=1`).then(
          (arr) => (Array.isArray(arr) ? (arr[0] ?? null) : arr),
        )
      : supabaseVitals().then((m) => m.getLatestVital(patientId)),

  // Alerts
  getAlerts: (patientId?: string): Promise<LiveAlert[]> =>
    API_URL
      ? apiFetch<LiveAlert[]>(`/alerts${patientId ? `?patientId=${patientId}` : ''}`)
      : supabaseAlerts().then((m) => m.getAlerts(patientId)),

  acknowledgeAlert: (id: string): Promise<void> =>
    API_URL
      ? apiFetch<void>(`/alerts/${id}/acknowledge`, { method: 'PATCH' })
      : supabaseAlerts().then((m) => m.acknowledgeAlert(id)),

  // Devices
  getDevices: (): Promise<Device[]> =>
    API_URL
      ? apiFetch<Device[]>('/devices')
      : supabaseDevices().then((m) => m.getDevices()),

  getDevice: (deviceId: string): Promise<Device | null> =>
    API_URL
      ? apiFetch<Device>(`/devices/${deviceId}`)
      : supabaseDevices().then((m) => m.getDevice(deviceId)),

  // Doctors
  getDoctors: (): Promise<Doctor[]> =>
    API_URL
      ? apiFetch<Doctor[]>('/doctors')
      : supabaseDoctors().then((m) => m.getDoctors()),
};
