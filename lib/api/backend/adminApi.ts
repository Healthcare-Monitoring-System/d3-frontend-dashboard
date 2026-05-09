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
 */
export async function getAdminDashboardMetrics(): Promise<AdminDashboardMetrics> {
  const data = await apiFetch<AdminDashboardMetrics>('/admin/dashboard/metrics');
  return data;
}
