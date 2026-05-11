import { apiFetch } from './http';
import type { VitalUpdate } from '@/lib/stores/vitalStore';

/**
 * Get the latest vital reading for a specific device
 * @param deviceId - Device ID
 * @returns Latest vital update or null if not found
 */
export async function getLatestVital(deviceId: string): Promise<VitalUpdate | null> {
  try {
    return await apiFetch<VitalUpdate>(`/vitals/${deviceId}/latest`);
  } catch (err) {
    if ((err as any)?.status === 404) {
      console.warn(`No vitals found for device ${deviceId}`);
      return null;
    }
    console.error(`Failed to fetch latest vital for ${deviceId}:`, err);
    throw err;
  }
}

/**
 * Get historical vital readings for a specific device
 * @param deviceId - Device ID
 * @param start - Time range in format '-Xh' (e.g., '-1h', '-24h'). Default: '-1h'
 * @param limit - Maximum number of records to return. Default: 300
 * @returns Array of vital updates
 */
export async function getVitalHistory(
  deviceId: string,
  start = '-1h',
  limit = 300,
): Promise<VitalUpdate[]> {
  try {
    const params = new URLSearchParams({
      start,
      limit: String(limit),
    });
    return await apiFetch<VitalUpdate[]>(
      `/vitals/${deviceId}/history?${params.toString()}`,
    );
  } catch (err) {
    console.error(`Failed to fetch vital history for ${deviceId}:`, err);
    throw err;
  }
}

/**
 * Get vital history for a patient (resolves active device automatically)
 * @param patientId - Patient ID
 * @param limit - Maximum number of records to return. Default: 50
 * @returns Array of vital updates
 */
export async function getVitalsForPatient(
  patientId: string,
  limit?: number,
): Promise<VitalUpdate[]> {
  try {
    const params = limit ? `?limit=${limit}` : '';
    return await apiFetch<VitalUpdate[]>(
      `/vitals/patient/${patientId}/history${params}`,
    );
  } catch (err) {
    console.error(`Failed to fetch vitals for patient ${patientId}:`, err);
    throw err;
  }
}

/**
 * Record a new vital reading (typically called by monitoring service)
 * @param data - Vital reading data
 * @returns Created vital update
 */
export async function recordVital(data: Partial<VitalUpdate>): Promise<VitalUpdate> {
  try {
    return await apiFetch<VitalUpdate>('/vitals', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.error('Failed to record vital:', err);
    throw err;
  }
}
