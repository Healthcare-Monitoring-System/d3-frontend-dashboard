import { apiFetch } from './http';

export interface AdminDashboardMetrics {
  totalUsers: number;
  totalDoctors: number;
  totalPatients: number;
  totalDevices: number;
  activeAlerts: number;
  alertTrends: Array<{
    day: string;
    date: string;
    count: number;
  }>;
  recentPatients: Array<{
    id: string;
    name: string;
    email?: string;
    status?: string;
  }>;
}

/**
 * Fetch aggregated admin dashboard metrics
 * @returns Admin dashboard metrics with user counts, active alerts, and trends
 */
export async function getAdminDashboardMetrics(): Promise<AdminDashboardMetrics> {
  try {
    const data = await apiFetch<AdminDashboardMetrics>('/admin/dashboard/metrics');
    return data;
  } catch (err) {
    console.error('Failed to fetch admin dashboard metrics:', err);
    throw err;
  }
}

/**
 * Get system health status
 * @returns System health information
 */
export async function getSystemHealth(): Promise<{
  status: 'healthy' | 'degraded' | 'critical';
  uptime: number;
  services: Record<string, { status: string; latency: number }>;
}> {
  try {
    return await apiFetch('/admin/system/health');
  } catch (err) {
    console.error('Failed to fetch system health:', err);
    throw err;
  }
}

/**
 * Get audit logs
 * @param limit - Maximum number of logs to return. Default: 100
 * @returns Array of audit log entries
 */
export async function getAuditLogs(limit = 100): Promise<any[]> {
  try {
    return await apiFetch<any[]>(`/admin/audit/logs?limit=${limit}`);
  } catch (err) {
    console.error('Failed to fetch audit logs:', err);
    throw err;
  }
}

/**
 * Get all users in the system
 * @returns Array of users
 */
export async function getAllUsers(): Promise<any[]> {
  try {
    return await apiFetch<any[]>('/admin/users');
  } catch (err) {
    console.error('Failed to fetch users:', err);
    throw err;
  }
}

/**
 * Get device statistics
 * @returns Device statistics including active, inactive, and faulty devices
 */
export async function getDeviceStatistics(): Promise<{
  active: number;
  inactive: number;
  faulty: number;
  total: number;
}> {
  try {
    return await apiFetch('/admin/devices/stats');
  } catch (err) {
    console.error('Failed to fetch device statistics:', err);
    throw err;
  }
}
