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

export interface AuditEventParams {
  limit?: number;
  userId?: string;
  action?: string;
  startDate?: string;
  endDate?: string;
}

/**
 * Get audit events with optional filtering
 * @param params - Query parameters for filtering
 * @returns Array of audit events
 */
export async function getAuditEvents(params?: AuditEventParams): Promise<AuditEventRow[]> {
  try {
    const qs = new URLSearchParams();
    if (params?.limit)     qs.set('limit',     String(params.limit));
    if (params?.userId)    qs.set('userId',    params.userId);
    if (params?.action)    qs.set('action',    params.action);
    if (params?.startDate) qs.set('startDate', params.startDate);
    if (params?.endDate)   qs.set('endDate',   params.endDate);
    const query = qs.toString() ? `?${qs.toString()}` : '';
    return await apiFetch<AuditEventRow[]>(`/audit-events${query}`);
  } catch (err) {
    console.error('Failed to fetch audit events:', err);
    throw err;
  }
}

/**
 * Get audit events for a specific user
 * @param userId - User ID
 * @param limit - Maximum number of records
 * @returns Array of audit events for the user
 */
export async function getUserAuditEvents(userId: string, limit = 50): Promise<AuditEventRow[]> {
  try {
    return await apiFetch<AuditEventRow[]>(
      `/audit-events/user/${userId}?limit=${limit}`
    );
  } catch (err) {
    console.error(`Failed to fetch audit events for user ${userId}:`, err);
    throw err;
  }
}

/**
 * Get audit events by action type
 * @param action - Action type to filter by
 * @param limit - Maximum number of records
 * @returns Array of audit events
 */
export async function getAuditEventsByAction(action: string, limit = 50): Promise<AuditEventRow[]> {
  try {
    return await apiFetch<AuditEventRow[]>(
      `/audit-events/action/${action}?limit=${limit}`
    );
  } catch (err) {
    console.error(`Failed to fetch audit events for action ${action}:`, err);
    throw err;
  }
}

/**
 * Get a specific audit event
 * @param eventId - Event ID
 * @returns Audit event details
 */
export async function getAuditEvent(eventId: string): Promise<AuditEventRow> {
  try {
    return await apiFetch<AuditEventRow>(`/audit-events/${eventId}`);
  } catch (err) {
    console.error(`Failed to fetch audit event ${eventId}:`, err);
    throw err;
  }
}
