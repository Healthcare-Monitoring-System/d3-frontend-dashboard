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
 * Fetch aggregated admin dashboard metrics.
 * Pass orgId to scope counts to a specific organization (used by h_admin).
 */
export async function getAdminDashboardMetrics(orgId?: string): Promise<AdminDashboardMetrics> {
  const url = orgId ? `/admin/dashboard/metrics?organizationId=${orgId}` : '/admin/dashboard/metrics';
  return apiFetch<AdminDashboardMetrics>(url);
}
