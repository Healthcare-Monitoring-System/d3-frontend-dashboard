import { supabase } from '@/lib/supabase';

// ── types ──────────────────────────────────────────────────────────────────

export interface AuditEvent {
  id: string;
  time: string;          // formatted datetime
  actor: string;         // doctor display_name or actor_type fallback
  action: string;
  detail: string;
  level: 'info' | 'warning' | 'critical';
}

interface DbAuditEvent {
  id: string;
  ts: string;
  actor_type: string;
  action: string;
  payload: Record<string, unknown> | null;
  doctors: { display_name: string } | null;
}

// ── level inference from action string ────────────────────────────────────

function inferLevel(action: string): AuditEvent['level'] {
  const lower = action.toLowerCase();
  if (lower.includes('delete') || lower.includes('critical') || lower.includes('error')) return 'critical';
  if (lower.includes('warn') || lower.includes('offline') || lower.includes('fail')) return 'warning';
  return 'info';
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString('en-CA', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false,
  }).replace(',', '');
}

// ── public API ─────────────────────────────────────────────────────────────

export async function getAuditEvents(limit = 200): Promise<AuditEvent[]> {
  const { data, error } = await supabase
    .from('audit_events')
    .select(`
      id,
      ts,
      actor_type,
      action,
      payload,
      doctors(display_name)
    `)
    .order('ts', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);

  return (data as unknown as DbAuditEvent[]).map((row) => ({
    id: row.id,
    time: formatTime(row.ts),
    actor: row.doctors?.display_name ?? row.actor_type ?? 'System',
    action: row.action,
    detail: typeof row.payload?.detail === 'string'
      ? row.payload.detail
      : JSON.stringify(row.payload ?? {}),
    level: (typeof row.payload?.level === 'string'
      ? row.payload.level as AuditEvent['level']
      : inferLevel(row.action)),
  }));
}
