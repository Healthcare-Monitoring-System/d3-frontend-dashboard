'use client';

import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
} from 'recharts';

import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { useAuthStore } from '@/lib/stores/authStore';
import { apiClient } from '@/lib/api/client';
import type { AdminDashboardMetrics } from '@/lib/api/backend/adminApi';
import { getInitials } from '@/lib/utils/getInitials';

type LoadingState = 'idle' | 'loading' | 'error' | 'success';

export default function AdminDashboardPage() {
  const { user } = useAuthStore();
  const [metrics, setMetrics] = useState<AdminDashboardMetrics | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setLoadingState('loading');
        const data = await apiClient.getAdminDashboardMetrics();
        setMetrics(data);
        setLoadingState('success');
      } catch (err) {
        console.error('Failed to fetch admin dashboard metrics:', err);
        setErrorMessage(
          err instanceof Error ? err.message : 'Failed to load dashboard data'
        );
        setLoadingState('error');
      }
    };

    fetchMetrics();
  }, []);

  const isLoading = loadingState === 'loading';
  const isError = loadingState === 'error';

  if (isError) {
    return (
      <RoleLayout allowedRole="admin">
        <DashboardShell title="Admin Dashboard" fallbackRole="admin">
          <div className="space-y-6">
            <div className="rounded-xl border border-red-200 bg-red-50 p-6">
              <h2 className="text-lg font-semibold text-red-900 mb-2">
                Error Loading Dashboard
              </h2>
              <p className="text-red-700">{errorMessage}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          </div>
        </DashboardShell>
      </RoleLayout>
    );
  }

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="Admin Dashboard" fallbackRole="admin">
        <div className="space-y-6 sm:space-y-8">
          {/* Hero Section */}
          <section className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm backdrop-blur-sm sm:rounded-2xl sm:px-6 sm:py-5 lg:px-7">
            <div className="flex items-center justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-text-secondary">
                  System Overview
                </p>
                <h1 className="text-[1.75rem] sm:text-3xl font-heading font-bold tracking-tight text-text-primary lg:text-4xl">
                  Welcome back, {user?.name || 'Admin'}
                </h1>
                <p className="text-sm leading-6 text-text-secondary lg:text-base">
                  Monitor system health, track patient metrics, and manage connected devices in real-time.
                </p>
              </div>
            </div>
          </section>

          {/* Key Metrics Cards */}
          {isLoading ? (
            <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-4 animate-pulse">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="rounded-xl border border-card-border bg-surface p-4 h-24 sm:h-28"
                />
              ))}
            </div>
          ) : metrics ? (
            <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Total Users"
                value={metrics.totalUsers}
                sub="across all roles"
              />
              <StatCard
                label="Doctors"
                value={metrics.totalDoctors}
                sub="clinical staff"
              />
              <StatCard
                label="Patients"
                value={metrics.totalPatients}
                sub="under care"
              />
              <StatCard
                label="Connected Devices"
                value={metrics.totalDevices}
                sub="active monitors"
              />
            </div>
          ) : null}

          {/* Active Alerts Status */}
          {!isLoading && metrics ? (
            <Card aria-labelledby="active-alerts-title">
              <div className="mb-4 sm:mb-5 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2
                    id="active-alerts-title"
                    className="text-lg sm:text-xl font-heading font-semibold text-text-primary"
                  >
                    Active Alerts
                  </h2>
                  <p className="text-sm leading-6 text-text-secondary">
                    Unacknowledged alerts requiring immediate attention.
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-card-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary shadow-xs">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-critical"
                  />
                  {metrics.activeAlerts} active
                </div>
              </div>

              {metrics.activeAlerts === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <svg
                    className="h-12 w-12 text-text-muted mb-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <p className="text-text-secondary font-medium">
                    All systems normal
                  </p>
                  <p className="text-sm text-text-muted">
                    No active alerts to display
                  </p>
                </div>
              ) : (
                <p className="text-sm text-warning font-medium">
                  {metrics.activeAlerts} alert{metrics.activeAlerts !== 1 ? 's' : ''} pending review
                </p>
              )}
            </Card>
          ) : null}

          {/* Alert Trends Chart */}
          {!isLoading && metrics && metrics.alertTrends.length > 0 ? (
            <Card aria-labelledby="alert-trends-title">
              <div className="mb-4 sm:mb-5 space-y-1">
                <h2
                  id="alert-trends-title"
                  className="text-lg sm:text-xl font-heading font-semibold text-text-primary"
                >
                  Weekly Alert Trends
                </h2>
                <p className="text-sm leading-6 text-text-secondary">
                  Alert count over the last 7 days including days with zero alerts.
                </p>
              </div>

              <div className="h-80 -ml-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.alertTrends} margin={{ left: 0, right: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-chart-grid)" />
                    <XAxis
                      dataKey="day"
                      stroke="var(--color-text-muted)"
                      style={{ fontSize: '12px' }}
                    />
                    <YAxis stroke="var(--color-text-muted)" style={{ fontSize: '12px' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--color-card-bg)',
                        borderColor: 'var(--color-card-border)',
                        borderRadius: '0.5rem',
                      }}
                      cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                    />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]} name="Alerts">
                      {metrics.alertTrends.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.count > 5 ? '#ef4444' : '#3b82f6'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          ) : null}

          {/* Recent Patients Grid */}
          {!isLoading && metrics ? (
            <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
              <Card aria-labelledby="recent-patients-title">
                <div className="mb-4 sm:mb-5 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h2
                      id="recent-patients-title"
                      className="text-lg sm:text-xl font-heading font-semibold text-text-primary"
                    >
                      Recent Patients
                    </h2>
                    <p className="text-sm leading-6 text-text-secondary">
                      Latest patients added to the system.
                    </p>
                  </div>
                </div>

                {metrics.recentPatients.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <svg
                      className="h-12 w-12 text-text-muted mb-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M12 4.354a4 4 0 110 5.292M15 21H3v-2a6 6 0 0112 0v2z"
                      />
                    </svg>
                    <p className="text-text-secondary font-medium">
                      No patients yet
                    </p>
                    <p className="text-sm text-text-muted">
                      Patients will appear here as they are added to the system
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {metrics.recentPatients.map((patient) => (
                      <div
                        key={patient.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-card-border bg-surface px-4 py-3 transition-colors hover:bg-surface-alt"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-text-primary truncate">
                            {patient.name}
                          </p>
                          {patient.email && (
                            <p className="text-xs leading-5 text-text-muted truncate">
                              {patient.email}
                            </p>
                          )}
                        </div>
                        {patient.status && (
                          <span
                            className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                              patient.status === 'critical'
                                ? 'bg-red-100 text-red-700'
                                : patient.status === 'warning'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-green-100 text-green-700'
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                patient.status === 'critical'
                                  ? 'bg-red-600'
                                  : patient.status === 'warning'
                                  ? 'bg-yellow-600'
                                  : 'bg-green-600'
                              }`}
                            />
                            {patient.status.charAt(0).toUpperCase() +
                              patient.status.slice(1)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          ) : null}

          {/* Footer */}
          {!isLoading && metrics ? (
            <div className="rounded-lg border border-card-border bg-surface px-4 py-3 text-center">
              <p className="text-xs text-text-muted">
                Dashboard data refreshed at{' '}
                <span className="font-medium text-text-secondary">
                  {new Date().toLocaleTimeString()}
                </span>
              </p>
            </div>
          ) : null}
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
