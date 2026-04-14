'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { mockPatients, mockDevices, mockDoctors } from '@/lib/api/mock/mockData';

// Mock 7-day alert activity (counts per day)
const activityData = [
  { day: 'Mon', alerts: 4, logins: 12 },
  { day: 'Tue', alerts: 7, logins: 15 },
  { day: 'Wed', alerts: 2, logins: 10 },
  { day: 'Thu', alerts: 9, logins: 18 },
  { day: 'Fri', alerts: 5, logins: 14 },
  { day: 'Sat', alerts: 1, logins: 6 },
  { day: 'Sun', alerts: 3, logins: 8 },
];

export default function AdminDashboardPage() {
  const connected = mockDevices.filter((d) => d.status === 'connected').length;
  const critical = mockPatients.filter((p) => p.status === 'critical').length;
  const totalUsers = mockDoctors.length + mockPatients.length;
  const disconnected = mockDevices.length - connected;

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="Admin Dashboard">
        <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 lg:space-y-10">
          <section aria-labelledby="admin-overview-title" className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm backdrop-blur-sm sm:rounded-2xl sm:px-6 sm:py-5 lg:px-7">
            <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-text-secondary">Operations overview</p>
                <div className="space-y-2">
                  <h1 id="admin-overview-title" className="text-[1.75rem] sm:text-3xl font-heading font-bold tracking-tight text-text-primary lg:text-4xl">Admin command center</h1>
                  <p className="max-w-xl text-sm leading-6 text-text-secondary lg:text-base">
                    Monitor platform activity, patient risk distribution, and device health from a single operational view.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-4 lg:min-w-[26rem]">
                <div className="rounded-lg sm:rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 shadow-xs">
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Patients</p>
                  <p className="mt-1 text-lg font-heading font-semibold text-text-primary">{mockPatients.length}</p>
                </div>
                <div className="rounded-lg sm:rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 shadow-xs">
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Doctors</p>
                  <p className="mt-1 text-lg font-heading font-semibold text-text-primary">{mockDoctors.length}</p>
                </div>
                <div className="rounded-lg sm:rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 shadow-xs">
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Devices</p>
                  <p className="mt-1 text-lg font-heading font-semibold text-text-primary">{mockDevices.length}</p>
                </div>
                <div className="rounded-lg sm:rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 shadow-xs">
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Uptime</p>
                  <p className="mt-1 text-lg font-heading font-semibold text-normal">99.8%</p>
                </div>
              </div>
            </div>
          </section>

          <div aria-label="Key system metrics" className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Critical Alerts"
              value={critical}
              sub="needs immediate review"
              color="text-critical"
              icon={
                <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3.75m0 3.75h.01M10.29 3.86l-7.5 13A2 2 0 004.53 20h14.94a2 2 0 001.74-3.14l-7.5-13a2 2 0 00-3.42 0z" />
                </svg>
              }
            />
            <StatCard
              label="Devices Online"
              value={`${connected}/${mockDevices.length}`}
              sub={`${disconnected} offline or disconnected`}
              color="text-normal"
              icon={
                <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.25 9.75h7.5m-10.5 3h13.5M6.75 6.75h10.5A2.25 2.25 0 0119.5 9v6a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 15V9a2.25 2.25 0 012.25-2.25z" />
                </svg>
              }
            />
            <StatCard
              label="Total Users"
              value={totalUsers}
              sub={`${mockDoctors.length} doctors, ${mockPatients.length} patients`}
              color="text-text-primary"
              icon={
                <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 18.72a8.94 8.94 0 00-6-2.22 8.94 8.94 0 00-6 2.22m12 0A9 9 0 103 18.72m15 0A8.96 8.96 0 0112 21a8.96 8.96 0 01-6-2.28m9-10.47a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              }
            />
            <StatCard
              label="System Uptime"
              value="99.8%"
              sub="steady over the last 30 days"
              color="text-normal"
              icon={
                <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
                </svg>
              }
            />
          </div>

          <div className="grid gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)]">
            {/* 7-Day User Activity Chart */}
            <Card aria-labelledby="activity-chart-title" className="overflow-hidden">
              <div className="mb-4 sm:mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <h2 id="activity-chart-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">7-Day Activity</h2>
                  <p className="text-sm leading-6 text-text-secondary">Compare overall logins with alert volume to spot operational pressure quickly.</p>
                </div>
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-card-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary shadow-xs self-start" aria-label="Live dataset status">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-normal" />
                  Live dataset
                </div>
              </div>

              <p id="activity-chart-summary" className="sr-only">
                Bar chart showing 7-day activity. Logins range from 6 on Saturday to 18 on Thursday. Alerts peak at 9 on Thursday and are lowest at 1 on Saturday.
              </p>
              <div
                role="img"
                aria-labelledby="activity-chart-title"
                aria-describedby="activity-chart-summary"
                className="rounded-xl sm:rounded-2xl border border-card-border bg-surface px-2 py-3 sm:px-4 sm:py-4"
              >
                <ResponsiveContainer width="100%" height={220} minWidth={0} minHeight={0}>
                  <BarChart data={activityData} barCategoryGap="30%" accessibilityLayer>
                    <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--color-chart-axis)' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12, fill: 'var(--color-chart-axis)' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: 'var(--color-chart-background)', border: '1px solid var(--color-card-border)', borderRadius: 16, fontSize: 12, boxShadow: 'var(--shadow-md)' }}
                      cursor={{ fill: 'var(--color-surface-hover)' }}
                    />
                    <Bar dataKey="logins" name="Logins" fill="var(--color-sky)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="alerts" name="Alerts" radius={[4, 4, 0, 0]}>
                      {activityData.map((entry) => (
                        <Cell
                          key={entry.day}
                          fill={entry.alerts >= 7 ? 'var(--color-critical)' : entry.alerts >= 4 ? 'var(--color-warning)' : 'var(--color-normal)'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <span className="inline-flex items-center gap-2 rounded-full bg-surface-muted px-3 py-1.5 text-xs font-medium text-text-secondary"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-sky inline-block" /> Logins</span>
                <span className="inline-flex items-center gap-2 rounded-full bg-surface-muted px-3 py-1.5 text-xs font-medium text-text-secondary"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-normal inline-block" /> Alerts (low)</span>
                <span className="inline-flex items-center gap-2 rounded-full bg-surface-muted px-3 py-1.5 text-xs font-medium text-text-secondary"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-critical inline-block" /> Alerts (high)</span>
              </div>
            </Card>

            {/* Patient status breakdown */}
            <Card aria-labelledby="patient-status-title">
              <div className="mb-5 space-y-1">
                <h2 id="patient-status-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">Patient Status Breakdown</h2>
                <p className="text-sm leading-6 text-text-secondary">Current patient health distribution across the monitored population.</p>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {(['critical', 'warning', 'normal'] as const).map((status) => {
                  const count = mockPatients.filter((p) => p.status === status).length;
                  const pct = Math.round((count / mockPatients.length) * 100);
                  return (
                    <div key={status} className="rounded-lg sm:rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 sm:py-4 shadow-xs">
                      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                        <span className="font-semibold capitalize text-text-primary">{status}</span>
                        <span className="text-text-secondary">{count} <span className="text-text-muted">({pct}%)</span></span>
                      </div>
                      <div className="h-2.5 rounded-full bg-surface-muted overflow-hidden">
                        <div
                          className={`h-full rounded-full ${status === 'critical' ? 'bg-critical' : status === 'warning' ? 'bg-warning' : 'bg-normal'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Device Health Overview */}
          <Card aria-labelledby="device-health-title" className="overflow-hidden">
            <div className="mb-4 sm:mb-5 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-1">
                <h2 id="device-health-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">Device Health Overview</h2>
                <p className="text-sm leading-6 text-text-secondary">Track connection state, battery level, and assigned patient context for each monitored device.</p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-2 rounded-full bg-surface-muted px-3 py-1.5 font-medium text-text-secondary"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-normal inline-block" /> Connected</span>
                <span className="inline-flex items-center gap-2 rounded-full bg-surface-muted px-3 py-1.5 font-medium text-text-secondary"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-text-muted inline-block" /> Disconnected</span>
              </div>
            </div>
            <div
              tabIndex={0}
              aria-label="Device health data table. Scroll horizontally on smaller screens."
              className="overflow-x-auto rounded-xl sm:rounded-2xl border border-card-border bg-surface shadow-xs ui-focus-ring"
            >
              <table className="w-full min-w-[36rem] sm:min-w-0 text-sm">
                <caption className="sr-only">
                  Device health overview showing device ID, type, connection status, battery level, and assigned patient.
                </caption>
                <thead>
                  <tr className="border-b border-card-border bg-surface-muted">
                    <th scope="col" className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary">Device</th>
                    <th scope="col" className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary hidden sm:table-cell">Type</th>
                    <th scope="col" className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary">Status</th>
                    <th scope="col" className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary hidden md:table-cell">Battery</th>
                    <th scope="col" className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary hidden lg:table-cell">Patient</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {mockDevices.slice(0, 6).map((d) => (
                    <tr key={d.id} className="transition-colors hover:bg-surface-alt">
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <div className="font-mono text-xs font-semibold uppercase tracking-wide text-text-primary">{d.id}</div>
                          <div className="text-xs text-text-muted sm:hidden capitalize">{d.type.replace('_', ' ')}</div>
                          <div className="text-xs text-text-muted md:hidden">Battery: <span className={`${(d.batteryLevel ?? 0) > 50 ? 'text-normal' : (d.batteryLevel ?? 0) > 20 ? 'text-warning' : 'text-critical'} font-semibold`}>{d.batteryLevel ?? 0}%</span></div>
                          <div className="text-xs text-text-muted lg:hidden">Patient: <span className="text-text-secondary">{d.assignedPatient ?? '—'}</span></div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-text-secondary hidden sm:table-cell capitalize">{d.type.replace('_', ' ')}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold ${d.status === 'connected' ? 'bg-normal-bg text-normal' : 'bg-surface-muted text-text-secondary'}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${d.status === 'connected' ? 'bg-normal' : 'bg-text-muted'}`} />
                          {d.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 hidden md:table-cell">
                        <span className={`text-sm font-semibold ${(d.batteryLevel ?? 0) > 50 ? 'text-normal' : (d.batteryLevel ?? 0) > 20 ? 'text-warning' : 'text-critical'}`}>
                          {d.batteryLevel ?? 0}%
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-text-secondary hidden lg:table-cell">{d.assignedPatient ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
