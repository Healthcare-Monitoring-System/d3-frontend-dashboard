'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import Link from 'next/link';

import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/notifications/EmptyState';
import { useAuthStore } from '@/lib/stores/authStore';
import { useDeviceStore } from '@/lib/stores/deviceStore';
import { usePatientStore } from '@/lib/stores/patientStore';
import { useDoctorStore } from '@/lib/stores/doctorStore';
import { apiClient } from '@/lib/api/client';
import type { AdminDashboardMetrics } from '@/lib/api/backend/adminApi';
import { getInitials } from '@/lib/utils/getInitials';

type LoadingState = 'idle' | 'loading' | 'error' | 'success';

const CHART_COLORS = {
  primary: 'var(--color-chart-primary)',
  secondary: 'var(--color-chart-secondary)',
  success: '#10b981',
  warning: '#f59e0b',
  critical: '#ef4444',
};

export default function AdminDashboardPage() {
  const { user } = useAuthStore();
  const { devices, fetchDevices } = useDeviceStore();
  const { patients, fetchPatients } = usePatientStore();
  const { doctors, fetchDoctors } = useDoctorStore();
  
  const [metrics, setMetrics] = useState<AdminDashboardMetrics | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    fetchPatients();
    fetchDevices();
    fetchDoctors();
  }, [fetchPatients, fetchDevices, fetchDoctors]);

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

  // Compute additional metrics from stores
  const connectedDevices = useMemo(() => 
    devices.filter(d => d.status === 'connected').length,
    [devices]
  );
  const disconnectedDevices = useMemo(() => 
    devices.filter(d => d.status === 'disconnected').length,
    [devices]
  );
  const criticalPatients = useMemo(() => 
    patients.filter(p => p.status === 'critical'),
    [patients]
  );

  const isLoading = loadingState === 'loading';
  const isError = loadingState === 'error';

  if (isError) {
    return (
      <RoleLayout allowedRole="admin">
        <DashboardShell title="Admin Dashboard" fallbackRole="admin">
          <div className="max-w-7xl mx-auto">
            <div className="rounded-xl border border-red-200 bg-red-50/50 p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-red-900 mb-2">
                    Error Loading Dashboard
                  </h2>
                  <p className="text-red-700 text-sm">{errorMessage}</p>
                  <button
                    onClick={() => window.location.reload()}
                    className="mt-4 px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Retry
                  </button>
                </div>
              </div>
            </div>
          </div>
        </DashboardShell>
      </RoleLayout>
    );
  }

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="Admin Dashboard" fallbackRole="admin">
        <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 lg:space-y-10">
          {/* Hero Section */}
          <section aria-labelledby="admin-overview-title" className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm backdrop-blur-sm sm:rounded-2xl sm:px-6 sm:py-5 lg:px-7">
            <div className="flex items-center justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-text-secondary">
                  System Control Center
                </p>
                <h1 id="admin-overview-title" className="text-[1.75rem] sm:text-3xl font-heading font-bold tracking-tight text-text-primary lg:text-4xl">
                  Welcome, {user?.name || 'Administrator'}
                </h1>
                <p className="text-sm leading-6 text-text-secondary lg:text-base">
                  Manage system health, oversee all patients and providers, and monitor connected medical devices in real-time.
                </p>
              </div>
              <div className="flex h-30 w-30 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-navy to-sky-dark text-xl font-bold font-heading text-on-brand shadow-md overflow-hidden">
                {user?.avatar
                  ? <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
                  : getInitials(user?.name ?? 'Admin')
                }
              </div>
            </div>
          </section>

          {/* Key System Metrics */}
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
            <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="System metrics overview">
              <StatCard
                label="Total Users"
                value={metrics.totalUsers}
                sub="all roles in system"
                color="text-text-primary"
              />
              <StatCard
                label="Doctors"
                value={metrics.totalDoctors}
                sub="clinical staff"
                color="text-sky-dark"
              />
              <StatCard
                label="Patients"
                value={metrics.totalPatients}
                sub="under care"
                color="text-normal"
              />
              <StatCard
                label="Devices"
                value={metrics.totalDevices}
                sub="patient monitors"
                color="text-text-primary"
              />
            </div>
          ) : null}

          {/* Device Status & Critical Patients Grid */}
          <div className="grid gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            {/* Device Status Breakdown */}
            <Card aria-labelledby="device-status-title">
              <div className="mb-4 sm:mb-5 space-y-1">
                <h2 id="device-status-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">
                  Device Status
                </h2>
                <p className="text-sm leading-6 text-text-secondary">
                  Real-time connectivity of patient monitoring devices.
                </p>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {[
                  { label: 'Connected', value: connectedDevices, color: CHART_COLORS.success, dotColor: 'bg-green-500' },
                  { label: 'Disconnected', value: disconnectedDevices, color: CHART_COLORS.critical, dotColor: 'bg-red-500' },
                  { label: 'Total Devices', value: metrics?.totalDevices || 0, color: 'var(--color-text-primary)', dotColor: 'bg-slate-500' },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-card-border bg-surface px-4 py-3 shadow-xs">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 font-semibold text-text-primary text-sm">
                        <span className={`h-2.5 w-2.5 rounded-full ${item.dotColor}`} />
                        {item.label}
                      </span>
                      <span className="text-lg font-heading font-bold text-text-primary">
                        {item.value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Critical Patients */}
            <Card aria-labelledby="critical-patients-title">
              <div className="mb-4 sm:mb-5 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 id="critical-patients-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">
                    Critical Patients
                  </h2>
                  <p className="text-sm leading-6 text-text-secondary">
                    Patients requiring immediate clinical attention.
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-card-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary shadow-xs">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-critical animate-pulse" />
                  {criticalPatients.length}
                </div>
              </div>
              <div className="space-y-2">
                {criticalPatients.length === 0 ? (
                  <EmptyState
                    title="No critical patients"
                    description="All patients are currently stable. Monitor the system for any status changes."
                  />
                ) : (
                  criticalPatients.slice(0, 5).map((patient) => (
                    <div
                      key={patient.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-card-border bg-surface px-4 py-3 transition-colors hover:bg-surface-alt"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-text-primary text-sm">{patient.name}</p>
                        <p className="text-xs leading-5 text-text-muted">{patient.condition}</p>
                      </div>
                      <StatusBadge status="critical" showIcon={false} />
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Active Alerts & Chart Grid */}
          <div className="grid gap-4 sm:gap-6 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            {/* Active Alerts */}
            <Card aria-labelledby="active-alerts-title">
              <div className="mb-4 sm:mb-5 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 id="active-alerts-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">
                    Active Alerts
                  </h2>
                  <p className="text-sm leading-6 text-text-secondary">
                    Unacknowledged incidents.
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-card-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary shadow-xs">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-critical" />
                  <span className="text-sm font-semibold">{metrics?.activeAlerts || 0}</span>
                </div>
              </div>

              {metrics?.activeAlerts === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <svg className="h-12 w-12 text-text-muted mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-text-secondary font-medium">All systems normal</p>
                  <p className="text-sm text-text-muted">No active alerts</p>
                </div>
              ) : (
                <div className="rounded-xl border border-orange-200 bg-orange-50/50 p-4">
                  <p className="text-sm font-semibold text-orange-900">
                    {metrics?.activeAlerts} alert{metrics?.activeAlerts !== 1 ? 's' : ''} pending review
                  </p>
                </div>
              )}
            </Card>

            {/* Alert Trends Chart */}
            {metrics && metrics.alertTrends.length > 0 ? (
              <Card aria-labelledby="alert-trends-title">
                <div className="mb-4 sm:mb-5 space-y-1">
                  <h2 id="alert-trends-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">
                    Weekly Alert Trends
                  </h2>
                  <p className="text-sm leading-6 text-text-secondary">
                    7-day alert history including days with zero alerts.
                  </p>
                </div>

                <div className="h-64 -ml-4 -mb-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      data={metrics.alertTrends} 
                      margin={{ left: 0, right: 12, top: 8, bottom: 0 }}
                    >
                      <CartesianGrid 
                        strokeDasharray="3 3" 
                        stroke="var(--color-chart-grid)"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="day"
                        stroke="var(--color-text-muted)"
                        style={{ fontSize: '12px', fontWeight: 500 }}
                      />
                      <YAxis 
                        stroke="var(--color-text-muted)" 
                        style={{ fontSize: '12px' }}
                        width={28}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-card-bg)',
                          border: '1px solid var(--color-card-border)',
                          borderRadius: '0.5rem',
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                        }}
                        cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                        formatter={(value) => [value, 'Alerts']}
                        labelStyle={{ color: 'var(--color-text-primary)' }}
                      />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Alerts">
                        {metrics.alertTrends.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.count > 5 ? CHART_COLORS.critical : entry.count > 2 ? CHART_COLORS.warning : CHART_COLORS.success}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            ) : null}
          </div>

          {/* Doctors List */}
          <Card aria-labelledby="doctors-list-title">
            <div className="mb-4 sm:mb-5 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h2 id="doctors-list-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">
                  Clinical Staff
                </h2>
                <p className="text-sm leading-6 text-text-secondary">
                  Active doctors and their specializations {doctors.length > 0 ? `(${doctors.length} total)` : ''}
                </p>
              </div>
            </div>
            <div className="space-y-3">
              {doctors.length === 0 ? (
                <EmptyState
                  title="No doctors registered"
                  description="Clinical staff will appear here as they are added to the system."
                />
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {doctors.map((doctor) => (
                    <div
                      key={doctor.id}
                      className="flex items-center gap-4 rounded-xl border border-card-border bg-surface px-4 py-3 transition-colors hover:bg-surface-alt"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-sky-blue/10">
                        <span className="text-sm font-semibold text-sky-dark">
                          {getInitials(doctor.name)}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-text-primary text-sm">{doctor.name}</p>
                        <p className="text-xs leading-5 text-text-muted truncate">
                          {doctor.specialization || 'General Practitioner'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Recent Patients */}
          <Card aria-labelledby="recent-patients-title">
            <div className="mb-4 sm:mb-5 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h2 id="recent-patients-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">
                  Recent Patients
                </h2>
                <p className="text-sm leading-6 text-text-secondary">
                  Latest patients added to the system {metrics?.recentPatients.length ? `(${Math.min(metrics.recentPatients.length, 5)} shown)` : ''}
                </p>
              </div>
            </div>

            {metrics?.recentPatients.length === 0 ? (
              <EmptyState
                title="No patients yet"
                description="Patients will appear here as they are registered in the system."
              />
            ) : (
              <div className="space-y-2">
                {metrics?.recentPatients.map((patient) => (
                  <div
                    key={patient.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-card-border bg-surface px-4 py-3 transition-colors hover:bg-surface-alt"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-text-primary text-sm">{patient.name}</p>
                      {patient.email && (
                        <p className="text-xs leading-5 text-text-muted truncate">{patient.email}</p>
                      )}
                    </div>
                    {patient.status && (
                      <div className="shrink-0">
                        <StatusBadge status={patient.status as 'normal' | 'warning' | 'critical'} showIcon={false} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Footer Info */}
          {!isLoading && metrics ? (
            <div className="rounded-lg border border-card-border bg-surface px-4 py-3">
              <p className="text-xs text-text-muted text-center">
                Dashboard last updated at{' '}
                <span className="font-medium text-text-secondary">
                  {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </p>
            </div>
          ) : null}
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
