'use client';

import { useEffect, useMemo } from 'react';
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
import { usePatientStore } from '@/lib/stores/patientStore';
import { useAlertStore } from '@/lib/stores/alertStore';
import { useAuthStore } from '@/lib/stores/authStore';
import { getInitials } from '@/lib/utils/getInitials';
import { apiClient } from '@/lib/api/client';

type RecentReport = {
  patient: string;
  patientCode: string;
  type: string;
  date: string;
  size: string;
};

const RECENT_REPORTS: RecentReport[] = [];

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
  const { fetchPatients, patients } = usePatientStore();
  const { user } = useAuthStore();
  const setAlerts = useAlertStore((state) => state.setAlerts);

  // Fetch only patients assigned to this doctor via care_team (backend filters by doctorId).
  // Also load historical alerts scoped to the same care team.
  // Prefer domainId (doctor.doctor_id) for direct care_team lookup.
  // Fall back to user.id (users.id) so the backend can resolve the doctor row itself —
  // handles the case where domainId hasn't been set yet or was not returned by /api/auth/me.
  useEffect(() => {
    const doctorId = user?.domainId;
    // Use numeric DB user id as fallback; skip entirely if neither is available
    const userId = !doctorId && user?.id && /^\d+$/.test(user.id) ? user.id : undefined;
    if (!doctorId && !userId) return;
    fetchPatients(doctorId, userId);
    apiClient.getAlerts(undefined, doctorId, userId).then(setAlerts).catch(() => {});
  }, [fetchPatients, user?.domainId, user?.id, setAlerts]);

  const critical = useMemo(() => patients.filter((p) => p.status === 'critical'), [patients]);
  const warning  = useMemo(() => patients.filter((p) => p.status === 'warning'),  [patients]);
  const normal   = useMemo(() => patients.filter((p) => p.status === 'normal'),   [patients]);

  const allAlerts   = useAlertStore((state) => state.alerts);
  const acknowledge = useAlertStore((state) => state.acknowledge);
  // Hide alerts that have no patient association (null patient_id)
  const liveAlerts  = useMemo(() => allAlerts.filter((a) => a.patientId), [allAlerts]);

  // Acknowledge: persist to DB then update local store
  const handleAcknowledge = async (alertId: string) => {
    try {
      await apiClient.acknowledgeAlert(alertId);
    } catch { /* non-fatal */ }
    acknowledge(alertId);
  };

  const patientColumns = useMemo<Column<(typeof patients)[number]>[]>(
    () => [
      {
        key: 'name',
        header: 'Patient',
        sortable: true,
        render: (patient) => (
          <div className="font-semibold text-text-primary">{patient.name}</div>
        ),
      },
      {
        key: 'id',
        header: 'ID',
        sortable: true,
        render: (patient) => (
          <span className="font-mono text-xs text-text-muted">{patient.id}</span>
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
        key: 'status',
        header: 'Status',
        sortable: true,
        render: (patient) => <StatusBadge status={patient.status} />,
      },
      {
        key: 'lastUpdated',
        header: 'Last Updated',
        sortable: false,
        className: 'hidden sm:table-cell',
        render: (patient) => (
          <span className="text-text-muted text-sm">
            {patient.lastUpdated ? new Date(patient.lastUpdated).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—'}
          </span>
        ),
      },
      {
        key: 'actions' as never,
        header: 'Actions',
        className: 'text-right',
        render: (patient) => (
          <Link
            href={`/doctor/patients/${patient.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-dark hover:text-navy-light transition-colors whitespace-nowrap"
          >
            View
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        ),
      },
    ],
    []
  );

  return (
    <RoleLayout allowedRole="doctor">
      <DashboardShell title="Doctor Dashboard">
        <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 lg:space-y-10">
          <section aria-labelledby="doctor-overview-title" className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm backdrop-blur-sm sm:rounded-2xl sm:px-6 sm:py-5 lg:px-7">
            <div className="flex items-center justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-text-secondary">Care overview</p>
                <h1 id="doctor-overview-title" className="text-[1.75rem] sm:text-3xl font-heading font-bold tracking-tight text-text-primary lg:text-4xl">Doctor command center</h1>
                <p className="text-sm leading-6 text-text-secondary lg:text-base">
                  Prioritize urgent patients, review live alerts, and keep the entire ward visible from one clinical workspace.
                </p>
              </div>
              <div className="flex h-30 w-30 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-navy to-sky-dark text-xl font-bold font-heading text-on-brand shadow-md overflow-hidden">
                {user?.avatar
                  ? <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
                  : getInitials(user?.name ?? 'Dr')
                }
              </div>
            </div>
          </section>

          <div aria-label="Key patient metrics" className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total Patients" value={patients.length} sub="currently under your care" color="text-text-primary" />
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
                      onAcknowledge={() => handleAcknowledge(alert.id)}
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
                          <p className="text-xs leading-5 text-text-muted">{patient.condition}</p>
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
                      const percentage = patients.length === 0 ? 0 : Math.round((item.value / patients.length) * 100);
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
                <h2 id="all-patients-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">Patient List</h2>
                <p className="text-sm leading-6 text-text-secondary">Quick scan of patient condition, room assignment, and overall status.</p>
              </div>
              <Link href="/doctor/patients" className="ui-button-base ui-button-outline min-h-9 px-3 text-sm">
                Manage
              </Link>
            </div>
            <Table
              data={patients}
              columns={patientColumns}
              caption="All patients showing name, ID, condition, room, status, last updated, and actions."
            />
          </Card>

          <Card aria-labelledby="recent-reports-title" className="overflow-hidden">
            <div className="mb-4 sm:mb-5 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h2 id="recent-reports-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">Recent Reports</h2>
                <p className="text-sm leading-6 text-text-secondary">{RECENT_REPORTS.length} reports generated recently.</p>
              </div>
              <Link href="/doctor/reports" className="ui-button-base ui-button-outline min-h-9 px-3 text-sm">
                All Reports
              </Link>
            </div>
            <Table
              data={RECENT_REPORTS}
              columns={[
                {
                  key: 'patient',
                  header: 'Patient',
                  sortable: true,
                  render: (r) => (
                    <div className="space-y-0.5">
                      <p className="font-medium text-text-primary">{r.patient}</p>
                      <p className="font-mono text-xs text-text-muted">{r.patientCode}</p>
                    </div>
                  ),
                },
                {
                  key: 'type',
                  header: 'Report Type',
                  sortable: true,
                  render: (r) => <span className="text-text-secondary">{r.type}</span>,
                },
                {
                  key: 'date',
                  header: 'Date',
                  sortable: true,
                  render: (r) => (
                    <span className="text-text-secondary">
                      {new Date(r.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                  ),
                },
                {
                  key: 'size',
                  header: 'Size',
                  sortable: true,
                  className: 'hidden sm:table-cell',
                  render: (r) => <span className="text-text-secondary">{r.size}</span>,
                },
                {
                  key: 'download',
                  header: 'Action',
                  className: 'text-right',
                  render: () => (
                    <Link
                      href="/doctor/reports"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-dark hover:text-navy-light transition-colors"
                    >
                      <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download
                    </Link>
                  ),
                },
              ]}
              caption="Recent reports showing patient, report type, date, size, and download action."
            />
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
