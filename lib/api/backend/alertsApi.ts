import { apiFetch } from './http';
import type { LiveAlert } from '@/lib/stores/alertStore';

/**
 * Backend alert response shape
 */
interface BackendAlert {
  id: string;
  patientId: string | null;
  patientName: string | null;
  severity: 'critical' | 'warning';
  message: string;
  reason: string;
  timestamp: string;
  ts: string;
  acknowledged: boolean;
  deviceId: string;
  pulse: number | null;
  bloodOxygen: number | null;
  temperature: number | null;
  isFalling: boolean;
  isMoving: boolean;
  hrStatus: string | null;
  spo2Status: string | null;
  tempStatus: string | null;
}

/**
 * Convert backend alert to frontend LiveAlert format
 */
function toLocalAlert(a: BackendAlert): LiveAlert {
  return {
    id:           a.id,
    patientId:    a.patientId ?? '',
    patientName:  a.patientName ?? '',
    message:      a.reason ?? a.message,
    severity:     a.severity as LiveAlert['severity'],
    timestamp:    new Date(a.ts ?? a.timestamp),
    acknowledged: a.acknowledged,
  };
}

/**
 * Get all alerts, optionally filtered by patient or doctor
 * @param patientId - Optional patient ID to filter by
 * @param doctorId - Optional doctor ID to filter by
 * @returns Array of alerts formatted for frontend
 */
export async function getAlerts(patientId?: string, doctorId?: string): Promise<LiveAlert[]> {
  try {
    const params = new URLSearchParams();
    if (patientId) params.set('patientId', patientId);
    else if (doctorId) params.set('doctorId', doctorId);
    const qs = params.size ? `?${params.toString()}` : '';
    const raw = await apiFetch<BackendAlert[]>(`/alerts${qs}`);
    return raw.map(toLocalAlert);
  } catch (err) {
    console.error('Failed to fetch alerts:', err);
    throw err;
  }
}

/**
 * Mark an alert as acknowledged
 * @param id - Alert ID
 */
export async function acknowledgeAlert(id: string): Promise<void> {
  try {
    await apiFetch(`/alerts/${id}/acknowledge`, { method: 'PATCH' });
  } catch (err) {
    console.error(`Failed to acknowledge alert ${id}:`, err);
    throw err;
  }
}

/**
 * Get unacknowledged alerts count for a patient
 * @param patientId - Patient ID
 * @returns Count of unacknowledged alerts
 */
export async function getUnacknowledgedCount(patientId: string): Promise<number> {
  try {
    const result = await apiFetch<{ count: number }>(
      `/alerts/patient/${patientId}/unacknowledged/count`
    );
    return result.count;
  } catch (err) {
    console.error(`Failed to fetch unacknowledged count for ${patientId}:`, err);
    throw err;
  }
}

/**
 * Create a new alert (typically called by monitoring service)
 * @param data - Alert data
 * @returns Created alert
 */
export async function createAlert(data: Partial<BackendAlert>): Promise<LiveAlert> {
  try {
    const result = await apiFetch<BackendAlert>('/alerts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return toLocalAlert(result);
  } catch (err) {
    console.error('Failed to create alert:', err);
    throw err;
  }
}
