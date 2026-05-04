import { apiFetch } from './http';

export interface AuditEventRow {
  id:           string;
  ts:           string;
  userId:       string | null;
  actorName:    string | null;
  actorEmail:   string | null;
  actorRole:    string | null;
  action:       string;
  actionDetail: string;
  payload:      unknown;
}

export async function getAuditEvents(params?: {
  limit?: number;
  userId?: string;
  action?: string;
}): Promise<AuditEventRow[]> {
  const qs = new URLSearchParams();
  if (params?.limit)  qs.set('limit',  String(params.limit));
  if (params?.userId) qs.set('userId', params.userId);
  if (params?.action) qs.set('action', params.action);
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return apiFetch<AuditEventRow[]>(`/audit-events${query}`);
}
