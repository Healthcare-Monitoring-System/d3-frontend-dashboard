import { supabase } from '@/lib/supabase';
import type { LiveAlert } from '@/lib/stores/alertStore';

// ── raw DB row ─────────────────────────────────────────────────────────────

interface DbAlert {
  id: number;
  patient_id: number;
  device_id: string | null;
  ts: string;
  severity: string;
  reason: string;
  acknowledged: boolean;
  patients: { full_name: string } | null;
}

// ── mapper ─────────────────────────────────────────────────────────────────

function toSeverity(raw: string): LiveAlert['severity'] {
  if (raw === 'critical') return 'critical';
  if (raw === 'warning') return 'warning';
  return 'info';
}

function toAlert(row: DbAlert): LiveAlert {
  return {
    id: String(row.id),
    patientId: String(row.patient_id),
    patientName: row.patients?.full_name ?? 'Unknown',
    message: row.reason,
    severity: toSeverity(row.severity),
    timestamp: new Date(row.ts),
    acknowledged: row.acknowledged,
  };
}

// ── public API ─────────────────────────────────────────────────────────────

/**
 * Fetch recent alerts, newest first.
 * Pass `patientId` to filter to a single patient.
 * Joins patients table to resolve patientName.
 */
export async function getAlerts(patientId?: string): Promise<LiveAlert[]> {
  let query = supabase
    .from('alerts')
    .select(`
      id,
      patient_id,
      device_id,
      ts,
      severity,
      reason,
      acknowledged,
      patients(full_name)
    `)
    .order('ts', { ascending: false })
    .limit(100);

  if (patientId !== undefined) {
    query = query.eq('patient_id', Number(patientId));
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  return (data as unknown as DbAlert[]).map(toAlert);
}

/**
 * Mark an alert as acknowledged.
 * Writes go through a Next.js API route to keep the Supabase service key
 * server-side only. This function calls that route.
 */
export async function acknowledgeAlert(id: string): Promise<void> {
  const res = await fetch(`/api/alerts/${id}/acknowledge`, { method: 'PATCH' });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? 'Failed to acknowledge alert');
  }
}
