'use client';

import { useMemo } from 'react';
import { PieChart, Pie, Cell, Label, ResponsiveContainer } from 'recharts';
import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { AlertItem } from '@/components/medical/AlertItem';
import { StatCard } from '@/components/ui/StatCard';
import { Table, type Column } from '@/components/ui/Table';
import { EmptyState } from '@/components/notifications/EmptyState';
import { mockPatients } from '@/lib/api/mock/mockData';
import { useAlertStore } from '@/lib/stores/alertStore';

const STATUS_COLORS = {
  stable: 'var(--color-status-online)',
  warning: 'var(--color-status-warning)',
  critical: 'var(--color-status-offline)',
};

const StatusDonut = ({ stable, warning: warn, critical: crit }: { stable: number; warning: number; critical: number }) => {
  const total = stable + warn + crit;
  const data = [
    { name: 'Stable', value: stable, color: STATUS_COLORS.stable },
    { name: 'Warning', value: warn, color: STATUS_COLORS.warning },
    { name: 'Critical', value: crit, color: STATUS_COLORS.critical },
  ];
  return (
    <div className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={74}
            paddingAngle={3}
            dataKey="value"
            startAngle={90}
            endAngle={-270}
          >
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} stroke="none" />
            ))}
            <Label
              content={({ viewBox }) => {
                const { cx, cy } = viewBox as { cx: number; cy: number };
                return (
                  <>
                    <text x={cx} y={cy - 6} textAnchor="middle" dominantBaseline="middle" style={{ fontSize: 26, fontWeight: 700, fill: 'var(--color-text-primary)' }}>
                      {total}
                    </text>
                    <text x={cx} y={cy + 16} textAnchor="middle" dominantBaseline="middle" style={{ fontSize: 11, fill: 'var(--color-text-muted)' }}>
                      patients
                    </text>
                  </>
                );
              }}
            />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default function DoctorDashboardPage() {
  const critical = useMemo(() => mockPatients.filter((p) => p.status === 'critical'), []);
  const warning = useMemo(() => mockPatients.filter((p) => p.status === 'warning'), []);
  const normal = useMemo(() => mockPatients.filter((p) => p.status === 'normal'), []);

  // Live alerts from the alertStore (seeded + updated by mockSocketIO / real socket)
  const liveAlerts = useAlertStore((state) => state.alerts);
  const acknowledge = useAlertStore((state) => state.acknowledge);
  const latestAlert = useMemo(() => {
    const firstAlert = liveAlerts[0];
    if (!firstAlert) return 'No active incidents';
    return `${firstAlert.severity} alert on ${firstAlert.patientName}`;
  }, [liveAlerts]);

  const patientColumns = useMemo<Column<(typeof mockPatients)[number]>[]>(
    () => [
      {
        key: 'name',
        header: 'Patient',
        sortable: true,
        render: (patient) => (
          <div className="space-y-1">
            <div className="font-semibold text-text-primary">{patient.name}</div>
            <div className="text-xs text-text-muted md:hidden">{patient.condition}</div>
          </div>
        ),
      },
      {
        key: 'condition',
        header: 'Condition',
        sortable: true,
        className: 'hidden md:table-cell',
        render: (patient) => <span className="text-text-secondary">{patient.condition}</span>,
      },
      {
        key: 'roomNumber',
        header: 'Room',
        sortable: true,
        className: 'hidden lg:table-cell',
        render: (patient) => <span className="text-text-secondary">{patient.roomNumber}</span>,
      },
      {
        key: 'status',
        header: 'Status',
        sortable: true,
        render: (patient) => <StatusBadge status={patient.status} />,
      },
    ],
    []
  );

  return (
    <RoleLayout allowedRole="doctor">
      <DashboardShell title="Doctor Dashboard">
        <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 lg:space-y-10">
          <section aria-labelledby="doctor-overview-title" className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm backdrop-blur-sm sm:rounded-2xl sm:px-6 sm:py-5 lg:px-7">
            <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-text-secondary">Care overview</p>
                <div className="space-y-2">
                  <h1 id="doctor-overview-title" className="text-[1.75rem] sm:text-3xl font-heading font-bold tracking-tight text-text-primary lg:text-4xl">Doctor command center</h1>
                  <p className="max-w-xl text-sm leading-6 text-text-secondary lg:text-base">
                    Prioritize urgent patients, review live alerts, and keep the entire ward visible from one clinical workspace.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-4 lg:min-w-[26rem]">
                <div className="rounded-lg sm:rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 shadow-xs">
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Patients</p>
                  <p className="mt-1 text-lg font-heading font-semibold text-text-primary">{mockPatients.length}</p>
                </div>
                <div className="rounded-lg sm:rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 shadow-xs">
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Critical</p>
                  <p className="mt-1 text-lg font-heading font-semibold text-critical">{critical.length}</p>
                </div>
                <div className="rounded-lg sm:rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 shadow-xs">
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Warnings</p>
                  <p className="mt-1 text-lg font-heading font-semibold text-warning">{warning.length}</p>
                </div>
                <div className="rounded-lg sm:rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 shadow-xs">
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Latest alert</p>
                  <p className="mt-1 text-sm font-semibold leading-5 text-text-primary">{latestAlert}</p>
                </div>
              </div>
            </div>
          </section>

          <div aria-label="Key patient metrics" className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Patients" value={mockPatients.length} sub="currently under your care" color="text-text-primary" />
            <StatCard label="Critical Cases" value={critical.length} sub="needs immediate review" color="text-critical" />
            <StatCard label="Warning Cases" value={warning.length} sub="monitor closely" color="text-warning" />
            <StatCard label="Stable Patients" value={normal.length} sub="all vitals in normal range" color="text-normal" />
          </div>

          <div className="grid gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.9fr)]">
            <Card aria-labelledby="doctor-alerts-title">
              <div className="mb-4 sm:mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <h2 id="doctor-alerts-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">Recent Alerts</h2>
                  <p className="text-sm leading-6 text-text-secondary">Live incidents requiring acknowledgement or follow-up during this shift.</p>
                </div>
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-card-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary shadow-xs">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-critical" />
                  {liveAlerts.length} active
                </div>
              </div>
              <div className="space-y-2">
                {liveAlerts.length === 0 ? (
                  <EmptyState
                    title="No active alerts"
                    description="All monitored patients are currently clear. Review your patient list for routine follow-up."
                    actionLabel="View all patients"
                    actionHref="/doctor/patients"
                  />
                ) : (
                  liveAlerts.slice(0, 4).map((alert) => (
                    <AlertItem
                      key={alert.id}
                      patientName={alert.patientName}
                      message={alert.message}
                      severity={alert.severity}
                      timestamp={alert.timestamp}
                      acknowledged={alert.acknowledged}
                      onAcknowledge={() => acknowledge(alert.id)}
                    />
                  ))
                )}
              </div>
            </Card>

            <div className="flex flex-col gap-4 sm:gap-6">
              <Card aria-labelledby="critical-patients-title" className="flex-1">
                <div className="mb-4 sm:mb-5 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h2 id="critical-patients-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">Critical Patients</h2>
                    <p className="text-sm leading-6 text-text-secondary">Fast access to the patients who need attention first.</p>
                  </div>
                  <Link href="/doctor/patients" className="ui-button-base ui-button-outline min-h-9 px-3 text-sm">
                    View all
                  </Link>
                </div>
                <div className="space-y-2">
                  {critical.length === 0 ? (
                    <EmptyState
                      title="No critical patients"
                      description="Your current caseload has no patients in critical status."
                      actionLabel="View all patients"
                      actionHref="/doctor/patients"
                    />
                  ) : (
                    critical.map((patient) => (
                      <Link
                        key={patient.id}
                        href={`/doctor/patients/${patient.id}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-card-border bg-surface px-4 py-3 transition-colors hover:bg-surface-alt"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-text-primary">{patient.name}</p>
                          <p className="text-xs leading-5 text-text-muted">{patient.condition} · Room {patient.roomNumber}</p>
                        </div>
                        <StatusBadge status={patient.status} />
                      </Link>
                    ))
                  )}
                </div>
              </Card>

              <Card aria-labelledby="patient-status-title">
                <div className="mb-4 sm:mb-5 space-y-1">
                  <h2 id="patient-status-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">Patient Status Breakdown</h2>
                  <p className="text-sm leading-6 text-text-secondary">Balance urgent cases against the broader patient mix on your ward.</p>
                </div>
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="mx-auto h-36 w-36 shrink-0 sm:mx-0 sm:h-44 sm:w-44">
                    <StatusDonut stable={normal.length} warning={warning.length} critical={critical.length} />
                  </div>
                  <div className="flex-1 space-y-3">
                    {[
                      { label: 'Stable', value: normal.length, color: STATUS_COLORS.stable },
                      { label: 'Warning', value: warning.length, color: STATUS_COLORS.warning },
                      { label: 'Critical', value: critical.length, color: STATUS_COLORS.critical },
                    ].map((item) => {
                      const percentage = mockPatients.length === 0 ? 0 : Math.round((item.value / mockPatients.length) * 100);
                      return (
                        <div key={item.label} className="rounded-xl border border-card-border bg-surface px-4 py-3 shadow-xs">
                          <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                            <span className="flex items-center gap-2 font-semibold text-text-primary">
                              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                              {item.label}
                            </span>
                            <span className="text-text-secondary">{item.value} <span className="text-text-muted">({percentage}%)</span></span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-surface-muted">
                            <div className="h-full rounded-full" style={{ width: `${percentage}%`, backgroundColor: item.color }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Card>
            </div>
          </div>

          <Card aria-labelledby="all-patients-title" className="overflow-hidden">
            <div className="mb-4 sm:mb-5 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h2 id="all-patients-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">All Patients</h2>
                <p className="text-sm leading-6 text-text-secondary">Quick scan of patient condition, room assignment, and overall status.</p>
              </div>
              <Link href="/doctor/patients" className="ui-button-base ui-button-outline min-h-9 px-3 text-sm">
                Manage
              </Link>
            </div>
            <Table
              data={mockPatients}
              columns={patientColumns}
              caption="All patients quick view showing patient name, condition, room, and status."
              onRowClick={(patient) => {
                window.location.href = `/doctor/patients/${patient.id}`;
              }}
            />
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
