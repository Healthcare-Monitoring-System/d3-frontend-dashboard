'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Input } from '@/components/ui/Input';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Table, type Column } from '@/components/ui/Table';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PatientCard } from '@/components/medical/PatientCard';
import { EmptyState } from '@/components/notifications/EmptyState';
import { usePatientStore } from '@/lib/stores/patientStore';
import { useAuthStore } from '@/lib/stores/authStore';
import { useAlertStore } from '@/lib/stores/alertStore';
import { useRiskStore } from '@/lib/stores/riskStore';
import { useDebounce } from '@/hooks/useDebounce';
import { apiClient } from '@/lib/api/client';
import { riskLevelToSeverity, type RiskInfo } from '@/lib/types/risk';

type StatusFilter = 'all' | 'critical' | 'warning' | 'normal';

/** Inline badge to show a risk level in the table */
function RiskBadge({ risk }: { risk: RiskInfo | null | undefined }) {
  if (!risk) return <span className="text-xs text-text-muted">—</span>;
  const severity = riskLevelToSeverity(risk.riskLevel);
  const colors = {
    normal:   'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30',
    warning:  'bg-amber-500/15  text-amber-400  ring-1 ring-amber-500/30',
    critical: 'bg-red-500/15    text-red-400    ring-1 ring-red-500/30',
  } as const;
  const labels = { normal: 'Normal', warning: 'Warning', critical: 'Critical' } as const;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-full ${colors[severity]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${{ normal: 'bg-emerald-400', warning: 'bg-amber-400', critical: 'bg-red-400' }[severity]}`} />
      {labels[severity]}
    </span>
  );
}

export default function DoctorPatientsPage() {
  const router = useRouter();
  const { patients, fetchPatients } = usePatientStore();
  const { user } = useAuthStore();
  const alerts = useAlertStore((s) => s.alerts);
  const setAlerts = useAlertStore((s) => s.setAlerts);
  const risks = useRiskStore((s) => s.risks);

  // Skip fetch until domainId is hydrated — prevents fetching all patients before session resolves
  // Fall back to userId (users.id) if domainId is not set — backend resolves doctor_id internally.
  useEffect(() => {
    const doctorId = user?.domainId;
    const userId = !doctorId && user?.id && /^\d+$/.test(user.id) ? user.id : undefined;
    if (!doctorId && !userId) return;
    fetchPatients(doctorId, userId);
    // Load historical alerts scoped to this doctor's care team for alert badge counts
    apiClient.getAlerts(undefined, doctorId, userId).then(setAlerts).catch(() => {});
  }, [fetchPatients, user?.domainId, user?.id, setAlerts]);

  // Fetch risk predictions once patients are loaded and whenever the list changes
  useEffect(() => {
    if (patients.length === 0) return;
    const ids = patients.map((p) => p.id);
    apiClient.getPredictions(ids)
      .then((data) => useRiskStore.getState().setRisks(data))
      .catch(() => {});
  }, [patients]);

  /** Unacknowledged alert count per patient id */
  const alertsByPatient = useMemo(() => {
    const map: Record<string, number> = {};
    for (const a of alerts) {
      if (!a.acknowledged) map[a.patientId] = (map[a.patientId] ?? 0) + 1;
    }
    return map;
  }, [alerts]);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [view, setView] = useState<'table' | 'cards'>('table');

  const filtered = useMemo(() => {
    return patients.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        p.id.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchFilter = filter === 'all' || p.status === filter;
      return matchSearch && matchFilter;
    });
  }, [debouncedSearch, filter, patients]);

  const filterCounts = useMemo(() => ({
    all: patients.length,
    critical: patients.filter((p) => p.status === 'critical').length,
    warning: patients.filter((p) => p.status === 'warning').length,
    normal: patients.filter((p) => p.status === 'normal').length,
  }), [patients]);

  const patientColumns = useMemo<Column<(typeof filtered)[number]>[]>(
    () => [
      {
        key: 'name',
        header: 'Patient',
        sortable: true,
        render: (patient) => (
          <div className="space-y-1">
            <div className="font-semibold text-text-primary">{patient.name}</div>
            <div className="text-xs text-text-muted sm:hidden">{patient.id}</div>
          </div>
        ),
      },
      {
        key: 'id',
        header: 'ID',
        sortable: true,
        className: 'hidden sm:table-cell',
        render: (patient) => <span className="font-mono text-xs text-text-muted">{patient.id}</span>,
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
        render: (patient) => (
          <div className="flex items-center gap-2">
            <StatusBadge status={patient.status} />
            {alertsByPatient[patient.id] ? (
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-critical text-on-critical leading-none">
                {alertsByPatient[patient.id] > 9 ? '9+' : alertsByPatient[patient.id]}
              </span>
            ) : null}
          </div>
        ),
      },
      {
        key: 'currentRisk',
        header: 'Current Risk',
        className: 'hidden lg:table-cell',
        render: (patient) => <RiskBadge risk={risks[patient.id]?.currentRisk} />,
      },
      {
        key: 'futureRisk',
        header: 'Future Risk',
        className: 'hidden lg:table-cell',
        render: (patient) => <RiskBadge risk={risks[patient.id]?.futureRisk} />,
      },
      {
        key: 'lastUpdated',

        header: 'Last Updated',
        sortable: true,
        render: (patient) => (
          <span className="text-xs text-text-muted">{patient.lastUpdated ? new Date(patient.lastUpdated).toLocaleTimeString() : '—'}</span>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        className: 'text-right',
        render: () => <span className="text-xs font-medium text-sky-dark">View →</span>,
      },
    ],
    [alertsByPatient, risks]
  );

  return (
    <RoleLayout allowedRole="doctor">
      <DashboardShell title="Patients">
        <div className="space-y-5 max-w-7xl mx-auto">
          {/* Search + filter row */}
          <div className="flex flex-col min-[640px]:flex-row min-[640px]:flex-nowrap min-[640px]:items-center gap-2">
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or ID…"
              leftIcon={
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              }
              className="h-9 flex-1 min-w-[10rem]"
            />

            {/* Status filter tabs */}
            <SegmentedControl<StatusFilter>
              ariaLabel="Patient status filter"
              size="sm"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: <>All <span className="opacity-70">({filterCounts.all})</span></> },
                { value: 'critical', label: <>Critical <span className="opacity-70">({filterCounts.critical})</span></> },
                { value: 'warning', label: <>Warning <span className="opacity-70">({filterCounts.warning})</span></> },
                { value: 'normal', label: <>Normal <span className="opacity-70">({filterCounts.normal})</span></> },
              ]}
            />

            {/* View toggle */}
            <SegmentedControl<'table' | 'cards'>
              ariaLabel="Patient list view"
              size="sm"
              value={view}
              onChange={setView}
              options={[
                {
                  value: 'table',
                  ariaLabel: 'Table view',
                  label: (
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                  ),
                },
                {
                  value: 'cards',
                  ariaLabel: 'Card view',
                  label: (
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  ),
                },
              ]}
            />
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No patients found"
              description="Try clearing the search or changing the status filter to broaden the results."
              actionLabel="Clear filters"
              onAction={() => {
                setSearch('');
                setFilter('all');
              }}
            />
          ) : view === 'cards' ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((p) => (
                <PatientCard
                  key={p.id}
                  patient={{
                    id: p.id,
                    name: p.name,
                    age: p.age,
                    status: p.status,
                    lastUpdate: p.lastUpdated,
                  }}
                  onClick={() => router.push(`/doctor/patients/${p.id}`)}
                />
              ))}
            </div>
          ) : (
            <Table
              data={filtered}
              columns={patientColumns}
              caption="Patients table showing identity, condition, room, status, and last update."
              onRowClick={(patient) => router.push(`/doctor/patients/${patient.id}`)}
            />
          )}
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
