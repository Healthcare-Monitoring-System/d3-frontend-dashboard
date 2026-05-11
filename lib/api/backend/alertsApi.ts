import { apiFetch } from './http';
import type { LiveAlert } from '@/lib/stores/alertStore';

// Backend alert shape maps to LiveAlert via the compatibility fields
// (severity, message, timestamp) that the backend includes explicitly.

export async function getAlerts(
  patientId?: string,
  doctorId?: string,
  userId?: string,
  acknowledged?: 'all' | 'true' | 'false',
): Promise<LiveAlert[]> {
  const params = new URLSearchParams();
  if (patientId) params.set('patientId', patientId);
  else if (doctorId) params.set('doctorId', doctorId);
  else if (userId) params.set('userId', userId);
  if (acknowledged) params.set('acknowledged', acknowledged);
  const qs = params.size ? `?${params.toString()}` : '';
  const raw = await apiFetch<BackendAlert[]>(`/alerts${qs}`);
  return raw.map(toLocalAlert);
}

export async function acknowledgeAlert(id: string): Promise<void> {
  await apiFetch(`/alerts/${id}/acknowledge`, { method: 'PATCH' });
}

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
