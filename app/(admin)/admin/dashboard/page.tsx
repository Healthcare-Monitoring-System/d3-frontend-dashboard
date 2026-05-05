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
} from 'recharts';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { usePatientStore } from '@/lib/stores/patientStore';
import { useDeviceStore } from '@/lib/stores/deviceStore';
import { useDoctorStore } from '@/lib/stores/doctorStore';
import { useAuthStore } from '@/lib/stores/authStore';
import { getInitials } from '@/lib/utils/getInitials';
import { supabase } from '@/lib/supabase';
import Image from 'next/image';

export default function AdminDashboardPage() {
  const { patients, fetchPatients } = usePatientStore();
  const { devices, fetchDevices } = useDeviceStore();
  const { doctors, fetchDoctors } = useDoctorStore();
  useEffect(() => { fetchPatients(); fetchDevices(); fetchDoctors(); }, [fetchPatients, fetchDevices, fetchDoctors]);

  const [activityData, setActivityData] = useState<{ day: string; alerts: number }[]>([]);

  useEffect(() => {
    const since = new Date();
    since.setDate(since.getDate() - 6);
    since.setHours(0, 0, 0, 0);

    supabase
      .from('alerts')
      .select('ts')
      .gte('ts', since.toISOString())
      .then(({ data }) => {
        if (!data) return;
        // Build a map day-label → count for the last 7 days
        const days: { label: string; iso: string }[] = Array.from({ length: 7 }, (_, i) => {
          const d = new Date(since);
          d.setDate(d.getDate() + i);
          return {
            label: d.toLocaleDateString('en-US', { weekday: 'short' }),
            iso:   d.toISOString().slice(0, 10),
          };
        });
        const counts: Record<string, number> = {};
        for (const { iso } of days) counts[iso] = 0;
        for (const row of data as { ts: string }[]) {
          const day = row.ts.slice(0, 10);
          if (day in counts) counts[day]++;
        }
        setActivityData(days.map(({ label, iso }) => ({ day: label, alerts: counts[iso] })));
      });
  }, []);

  const connected = devices.filter((d) => d.status === 'connected').length;
  const critical = patients.filter((p) => p.status === 'critical').length;
  const totalUsers = doctors.length + patients.length;
  const disconnected = devices.length - connected;
  const { user } = useAuthStore();

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="Admin Dashboard">
        <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 lg:space-y-10">
          <section aria-labelledby="admin-overview-title" className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm backdrop-blur-sm sm:rounded-2xl sm:px-6 sm:py-5 lg:px-7">
            <div className="flex items-center justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-text-secondary">Operations overview</p>
                <h1 id="admin-overview-title" className="text-[1.75rem] sm:text-3xl font-heading font-bold tracking-tight text-text-primary lg:text-4xl">Admin command center</h1>
                <p className="text-sm leading-6 text-text-secondary lg:text-base">
                  Monitor platform activity, patient risk distribution, and device health from a single operational view.
                </p>
              </div>
              <div className="flex h-30 w-30 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-navy to-sky-dark text-xl font-bold font-heading text-on-brand shadow-md overflow-hidden">
                {user?.avatar
                  ? <Image src={user.avatar} alt={user?.name} className="h-full w-full object-cover" />
                  : getInitials(user?.name ?? 'Ad')
                }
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
              value={`${connected}/${devices.length}`}
              sub={`${disconnected} offline or disconnected`}
              color="text-normal"
              icon={
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
  <path strokeLinecap="round" strokeLinejoin="round" d="m7.875 14.25 1.214 1.942a2.25 2.25 0 0 0 1.908 1.058h2.006c.776 0 1.497-.4 1.908-1.058l1.214-1.942M2.41 9h4.636a2.25 2.25 0 0 1 1.872 1.002l.164.246a2.25 2.25 0 0 0 1.872 1.002h2.092a2.25 2.25 0 0 0 1.872-1.002l.164-.246A2.25 2.25 0 0 1 16.954 9h4.636M2.41 9a2.25 2.25 0 0 0-.16.832V12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 12V9.832c0-.287-.055-.57-.16-.832M2.41 9a2.25 2.25 0 0 1 .382-.632l3.285-3.832a2.25 2.25 0 0 1 1.708-.786h8.43c.657 0 1.281.287 1.709.786l3.284 3.832c.163.19.291.404.382.632M4.5 20.25h15A2.25 2.25 0 0 0 21.75 18v-2.625c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125V18a2.25 2.25 0 0 0 2.25 2.25Z" />
</svg>

              }
            />
            <StatCard
              label="Total Users"
              value={totalUsers}
              sub={`${doctors.length} doctors, ${patients.length} patients`}
              color="text-text-primary"
              icon={
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
</svg>


              }
            />
            <StatCard
              label="Device Uptime"
              value={devices.length > 0 ? `${Math.round((connected / devices.length) * 100)}%` : '—'}
              sub={`${connected} of ${devices.length} devices connected`}
              color={connected === devices.length ? 'text-normal' : connected > 0 ? 'text-warning' : 'text-critical'}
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
                  <h2 id="activity-chart-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">7-Day Alert Activity</h2>
                  <p className="text-sm leading-6 text-text-secondary">Alerts triggered each day over the last 7 days.</p>
                </div>
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-card-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary shadow-xs self-start" aria-label="Live dataset status">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-normal" />
                  Live dataset
                </div>
              </div>

              <p id="activity-chart-summary" className="sr-only">
                Bar chart showing alerts triggered per day over the last 7 days.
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
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--color-chart-axis)' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: 'var(--color-chart-background)', border: '1px solid var(--color-card-border)', borderRadius: 16, fontSize: 12, boxShadow: 'var(--shadow-md)' }}
                      cursor={{ fill: 'var(--color-surface-hover)' }}
                    />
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
                <span className="inline-flex items-center gap-2 rounded-full bg-surface-muted px-3 py-1.5 text-xs font-medium text-text-secondary"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-normal inline-block" /> Alerts (low)</span>
                <span className="inline-flex items-center gap-2 rounded-full bg-surface-muted px-3 py-1.5 text-xs font-medium text-text-secondary"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-warning inline-block" /> Alerts (medium)</span>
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
                  const count = patients.filter((p) => p.status === status).length;
                  const pct = Math.round((count / (patients.length || 1)) * 100);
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
                  {devices.slice(0, 6).map((d) => (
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
