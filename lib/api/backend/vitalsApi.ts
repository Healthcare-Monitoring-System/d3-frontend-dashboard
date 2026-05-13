import { apiFetch } from './http';
import type { VitalUpdate } from '@/lib/stores/vitalStore';

export async function getLatestVital(deviceId: string): Promise<VitalUpdate | null> {
  try {
    return await apiFetch<VitalUpdate>(`/vitals/${deviceId}/latest`);
  } catch {
    return null;
  }
}

export async function getVitalHistory(
  deviceId: string,
  start = '-1h',
  limit = 300,
): Promise<VitalUpdate[]> {
  return apiFetch<VitalUpdate[]>(
    `/vitals/${deviceId}/history?start=${encodeURIComponent(start)}&limit=${limit}`,
  );
}

/**
 * Resolve the active device for a patient then fetch its latest vital.
 * Kept for backward compat with callers that pass patientId.
 */
export async function getVitalsForPatient(
  patientId: string,
  limit?: number,
  start?: string,
  stop?: string,
): Promise<VitalUpdate[]> {
  const params = new URLSearchParams();
  if (limit !== undefined) params.set('limit', limit.toString());
  if (start) params.set('start', start);
  if (stop) params.set('stop', stop);
  const qs = params.toString();
  return apiFetch<VitalUpdate[]>(
    `/vitals/patient/${patientId}/history${qs ? `?${qs}` : ''}`,
  );
}
