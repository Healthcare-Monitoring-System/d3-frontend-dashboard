'use client';

import { use, useState, useMemo, useTransition, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Table, type Column } from '@/components/ui/Table';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LineChart } from '@/components/charts/LineChart';
import { AlertItem } from '@/components/medical/AlertItem';
import { EmptyState } from '@/components/notifications/EmptyState';
import {
  SkeletonChart,
  SkeletonTable,
} from '@/components/notifications/Skeleton';
import { usePatientStore } from '@/lib/stores/patientStore';
import { apiClient } from '@/lib/api/client';
import { supabase } from '@/lib/supabase';
import type { VitalUpdate } from '@/lib/stores/vitalStore';
import type { LiveAlert } from '@/lib/stores/alertStore';
import { getInitials } from '@/lib/utils/getInitials';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

const DEFAULT_HISTORY_TODAY = new Date().toISOString().slice(0, 10);
const DEFAULT_ALERT_FROM  = new Date(Date.now() - 7  * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const DEFAULT_REPORT_FROM = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

// Placeholder report row type (no reports storage API yet)
interface ReportRow { id: string; date: string; type: string; generatedBy: string; }

interface DeviceLogEntry {
  id: string;
  date: string;
  device: string;
  action: string;
  by: string;
}

export default function PatientHistoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  // ── Vitals section: single-day picker ───────────────────────────────────────
  const [vitalsDate, setVitalsDate] = useState(DEFAULT_HISTORY_TODAY);
  const [isVitalsFiltering, startVitalsFiltering] = useTransition();

  // ── Alerts section: date-range picker ────────────────────────────────────
  const [alertFrom, setAlertFrom] = useState(DEFAULT_ALERT_FROM);
  const [alertTo,   setAlertTo]   = useState(DEFAULT_HISTORY_TODAY);
  const resetAlertRange = () => { setAlertFrom(DEFAULT_ALERT_FROM); setAlertTo(DEFAULT_HISTORY_TODAY); };

  // ── Reports section: date-range picker ───────────────────────────────────
  const [reportFrom, setReportFrom] = useState(DEFAULT_REPORT_FROM);
  const [reportTo,   setReportTo]   = useState(DEFAULT_HISTORY_TODAY);
  const resetReportRange = () => { setReportFrom(DEFAULT_REPORT_FROM); setReportTo(DEFAULT_HISTORY_TODAY); };

  const { getById: getPatient, fetchPatients } = usePatientStore();
  useEffect(() => { fetchPatients(); }, [fetchPatients]);

  const patient = getPatient(id);

  const [allVitals, setAllVitals] = useState<VitalUpdate[]>([]);
  const [vitalsLoading, setVitalsLoading] = useState(false);
  const [allAlerts, setAllAlerts] = useState<LiveAlert[]>([]);
  const [deviceLog, setDeviceLog] = useState<DeviceLogEntry[]>([]);

  // ── fetch vitals + alerts ──────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    if (!patient) return;
    setVitalsLoading(true);
    try {
      const [vitals, alerts] = await Promise.all([
        apiClient.getVitals(patient.id, 500),
        apiClient.getAlerts(patient.id),
      ]);
      setAllVitals(vitals);
      setAllAlerts(alerts);
    } catch { /* keep existing */ }
    finally { setVitalsLoading(false); }
  }, [patient]);

  useEffect(() => { fetchData(); }, [fetchData]);
  // ── realtime: new alerts for this patient ──────────────────────────────
  useEffect(() => {
    const channel = supabase
      .channel(`alerts-history-${id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'alerts', filter: `patient_id=eq.${id}` },
        (payload) => {
          const row = payload.new as { id: number; patient_id: number; ts: string; severity: string; reason: string; acknowledged: boolean };
          const sev = (row.severity === 'critical' ? 'critical' : row.severity === 'warning' ? 'warning' : 'info') as LiveAlert['severity'];
          setAllAlerts((prev) => [
            {
              id: String(row.id),
              patientId: String(row.patient_id),
              patientName: patient?.name ?? '',
              message: row.reason,
              severity: sev,
              timestamp: new Date(row.ts),
              acknowledged: row.acknowledged,
            },
            ...prev,
          ]);
        },
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'alerts', filter: `patient_id=eq.${id}` },
        (payload) => {
          const row = payload.new as { id: number; acknowledged: boolean };
          setAllAlerts((prev) =>
            prev.map((a) => (a.id === String(row.id) ? { ...a, acknowledged: row.acknowledged } : a)),
          );
        },
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [id, patient?.name]);

  const handleAcknowledge = useCallback(async (alertId: string) => {
    await apiClient.acknowledgeAlert(alertId);
    setAllAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a)),
    );
  }, []);
  // ── device assignment log: fetch from DB + realtime subscription ───────
  const buildDeviceLog = useCallback(async () => {
    const { data, error } = await supabase
      .from('patient_device_assignments')
      .select('id, device_id, valid_from, valid_to')
      .eq('patient_id', Number(id))
      .order('valid_from', { ascending: false });

    if (error || !data) return;

    const entries: DeviceLogEntry[] = [];
    for (const row of data as { id: number; device_id: string; valid_from: string; valid_to: string | null }[]) {
      // "Assigned" row
      entries.push({
        id: `${row.id}-assign`,
        date: row.valid_from,
        device: row.device_id,
        action: 'Assigned',
        by: 'System',
      });
      // "Unassigned" row if valid_to is set
      if (row.valid_to) {
        entries.push({
          id: `${row.id}-unassign`,
          date: row.valid_to,
          device: row.device_id,
          action: 'Unassigned',
          by: 'System',
        });
      }
    }
    // Sort newest first
    entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setDeviceLog(entries);
  }, [id]);

  useEffect(() => {
    buildDeviceLog();

    // Realtime: watch for assignment changes for this patient
    const channel = supabase
      .channel(`device-log-${id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'patient_device_assignments',
          filter: `patient_id=eq.${id}`,
        },
        () => {
          // Re-fetch on any change
          buildDeviceLog();
        },
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [id, buildDeviceLog]);

  // Filter vitals to selected day
  const historicalData = useMemo(() => {
    const from = new Date(vitalsDate).getTime();
    const to   = new Date(vitalsDate + 'T23:59:59').getTime();
    return allVitals.filter((d) => {
      const t = new Date(d.timestamp).getTime();
      return t >= from && t <= to;
    });
  }, [allVitals, vitalsDate]);

  const hrData = useMemo(
    () => historicalData.map((d) => ({ timestamp: new Date(d.timestamp), value: d.pulse_rate })),
    [historicalData]
  );
  const spo2Data = useMemo(
    () => historicalData.map((d) => ({ timestamp: new Date(d.timestamp), value: d.spo2 })),
    [historicalData]
  );
  const tempData = useMemo(
    () => historicalData.map((d) => ({ timestamp: new Date(d.timestamp), value: d.temperature })),
    [historicalData]
  );

  // Filter alerts to alert date range
  const filteredAlerts = useMemo(() => {
    const from = new Date(alertFrom).getTime();
    const to   = new Date(alertTo + 'T23:59:59').getTime();
    return allAlerts.filter((a) => {
      const t = new Date(a.timestamp).getTime();
      return t >= from && t <= to;
    });
  }, [allAlerts, alertFrom, alertTo]);

  const reportColumns = useMemo<Column<ReportRow>[]>(
    () => [
      {
        key: 'date',
        header: 'Date',
        sortable: true,
        render: (report) => <span className="font-medium text-text-primary">{formatDate(report.date)}</span>,
      },
      {
        key: 'type',
        header: 'Type',
        sortable: true,
        render: (report) => <span className="text-text-secondary">{report.type}</span>,
      },
      {
        key: 'generatedBy',
        header: 'Generated By',
        sortable: true,
        className: 'hidden sm:table-cell',
        render: (report) => <span className="text-text-secondary">{report.generatedBy}</span>,
      },
      {
        key: 'download',
        header: 'Download',
        className: 'text-right',
        render: () => (
          <button className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-dark transition-colors hover:text-navy" onClick={() => {}}>
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            PDF
          </button>
        ),
      },
    ],
    []
  );

  const deviceLogColumns = useMemo<Column<DeviceLogEntry>[]>(
    () => [
      {
        key: 'date',
        header: 'Date',
        sortable: true,
        render: (entry) => <span className="font-medium text-text-primary">{formatDate(entry.date)}</span>,
      },
      {
        key: 'device',
        header: 'Device',
        sortable: true,
        render: (entry) => <span className="text-text-secondary">{entry.device}</span>,
      },
      {
        key: 'action',
        header: 'Action',
        sortable: true,
        render: (entry) => (
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
            entry.action === 'Connected'
              ? 'bg-status-normal-bg text-normal'
              : entry.action === 'Disconnected'
                ? 'bg-status-critical-bg text-critical'
                : 'bg-sky-pale text-navy'
          }`}>
            {entry.action}
          </span>
        ),
      },
      {
        key: 'by',
        header: 'By',
        sortable: true,
        className: 'hidden sm:table-cell',
        render: (entry) => <span className="text-text-secondary">{entry.by}</span>,
      },
    ],
    []
  );

  if (!patient) {
    return (
      <RoleLayout allowedRole="doctor">
        <DashboardShell title="Patient Not Found">
          <div className="text-center py-20">
            <p className="text-text-muted text-lg mb-5">
              Patient <span className="font-mono font-medium">{id}</span> was
              not found.
            </p>
            <Link href="/doctor/patients">
              <Button variant="secondary">Back to Patients</Button>
            </Link>
          </div>
        </DashboardShell>
      </RoleLayout>
    );
  }

  return (
    <RoleLayout allowedRole="doctor">
      <DashboardShell title={`History — ${patient.name}`}>
        <div className="space-y-5 max-w-7xl mx-auto">
          {/* Back navigation */}
          <Link
            href={`/doctor/patients/${id}`}
            className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text-primary transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Overview
          </Link>

          {/* Patient mini-header */}
          <Card padding="md">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-navy to-sky-dark flex items-center justify-center text-on-brand text-sm font-bold font-heading shadow-sm flex-shrink-0">
                  {getInitials(patient.name)}
                </div>
                <div>
                  <p className="font-semibold text-text-primary">
                    {patient.name}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <StatusBadge status={patient.status} />
                    <span className="text-xs text-text-muted">
                      {patient.condition}
                    </span>
                  </div>
                </div>
              </div>
              <Link href="/doctor/reports">
                <Button variant="outline" size="sm">Generate Report</Button>
              </Link>
            </div>
          </Card>

          {/* Historical Trend Charts */}
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <h2 className="text-lg font-heading font-semibold text-text-primary">
                Trends for {new Date(vitalsDate + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </h2>
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-text-muted whitespace-nowrap">Date</label>
                <input
                  type="date"
                  value={vitalsDate}
                  max={DEFAULT_HISTORY_TODAY}
                  onChange={(e) => startVitalsFiltering(() => setVitalsDate(e.target.value))}
                  className="h-8 px-3 rounded-lg border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                  aria-busy={isVitalsFiltering}
                />
                <button
                  onClick={() => startVitalsFiltering(() => setVitalsDate(DEFAULT_HISTORY_TODAY))}
                  className="text-xs text-sky hover:text-navy font-medium transition-colors whitespace-nowrap"
                >
                  Today
                </button>
              </div>
            </div>
            <div className="space-y-4">
              {/* Heart Rate */}
              <Card padding="md">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-text-primary">
                    Heart Rate
                  </h3>
                  <span className="text-xs text-text-muted">
                    Normal: 60–100 bpm
                  </span>
                </div>
                {isVitalsFiltering ? (
                  <SkeletonChart height={160} />
                ) : (
                  <LineChart
                    data={hrData}
                    color="var(--color-chart-primary)"
                    showArea
                    height={160}
                    normalRange={{ min: 60, max: 100 }}
                    timeRange="day"
                  />
                )}
              </Card>

              {/* SpO2 */}
              <Card padding="md">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-text-primary">
                    Oxygen Level (SpO2)
                  </h3>
                  <span className="text-xs text-text-muted">
                    Normal: 94–100%
                  </span>
                </div>
                {isVitalsFiltering ? (
                  <SkeletonChart height={160} />
                ) : (
                  <LineChart
                    data={spo2Data}
                    color="var(--color-chart-secondary)"
                    showArea
                    height={160}
                    normalRange={{ min: 94, max: 100 }}
                    timeRange="day"
                  />
                )}
              </Card>

              {/* Temperature */}
              <Card padding="md">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-text-primary">
                    Temperature
                  </h3>
                  <span className="text-xs text-text-muted">
                    Normal: 36.5–37.5 °C
                  </span>
                </div>
                {isVitalsFiltering ? (
                  <SkeletonChart height={160} />
                ) : (
                  <LineChart
                    data={tempData}
                    color="var(--color-chart-tertiary)"
                    showArea
                    height={160}
                    normalRange={{ min: 36.5, max: 37.5 }}
                    timeRange="day"
                  />
                )}
              </Card>
            </div>
          </section>

          {/* Alerts Timeline */}
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <h2 className="text-lg font-heading font-semibold text-text-primary">Alerts Timeline</h2>
              <div className="flex flex-wrap items-center gap-2">
                <label className="text-sm font-medium text-text-muted whitespace-nowrap">From</label>
                <input
                  type="date"
                  value={alertFrom}
                  max={alertTo}
                  onChange={(e) => setAlertFrom(e.target.value)}
                  className="h-8 px-3 rounded-lg border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                />
                <label className="text-sm font-medium text-text-muted whitespace-nowrap">To</label>
                <input
                  type="date"
                  value={alertTo}
                  min={alertFrom}
                  max={DEFAULT_HISTORY_TODAY}
                  onChange={(e) => setAlertTo(e.target.value)}
                  className="h-8 px-3 rounded-lg border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                />
                <button
                  onClick={resetAlertRange}
                  className="text-xs text-sky hover:text-navy font-medium transition-colors whitespace-nowrap"
                >
                  Last 7 days
                </button>
              </div>
            </div>
            <Card padding="md">
              {filteredAlerts.length === 0 ? (
                <EmptyState
                  title="No alerts in this date range"
                  description="Try widening the range to review older incidents."
                  actionLabel="Reset to last 7 days"
                  onAction={resetAlertRange}
                  className="shadow-none"
                />
              ) : (
                <div className="space-y-2">
                  {filteredAlerts.map((alert) => (
                    <AlertItem
                      key={alert.id}
                      patientName={patient.name}
                      message={alert.message}
                      severity={alert.severity}
                      timestamp={alert.timestamp}
                      acknowledged={alert.acknowledged}
                      onAcknowledge={() => handleAcknowledge(alert.id)}
                    />
                  ))}
                </div>
              )}
            </Card>
          </section>

          {/* Reports List */}
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <h2 className="text-lg font-heading font-semibold text-text-primary">Reports</h2>
              <div className="flex flex-wrap items-center gap-2">
                <label className="text-sm font-medium text-text-muted whitespace-nowrap">From</label>
                <input
                  type="date"
                  value={reportFrom}
                  max={reportTo}
                  onChange={(e) => setReportFrom(e.target.value)}
                  className="h-8 px-3 rounded-lg border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                />
                <label className="text-sm font-medium text-text-muted whitespace-nowrap">To</label>
                <input
                  type="date"
                  value={reportTo}
                  min={reportFrom}
                  max={DEFAULT_HISTORY_TODAY}
                  onChange={(e) => setReportTo(e.target.value)}
                  className="h-8 px-3 rounded-lg border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                />
                <button
                  onClick={resetReportRange}
                  className="text-xs text-sky hover:text-navy font-medium transition-colors whitespace-nowrap"
                >
                  Last 30 days
                </button>
              </div>
            </div>
            <Table
              data={[] as ReportRow[]}
              columns={reportColumns}
              caption="Reports table showing report date, type, generator, and download action."
              emptyStateTitle="No reports available"
              emptyStateDescription="Generate a report for this patient to populate the history list."
              emptyStateActionLabel="Generate report"
              emptyStateActionHref="/doctor/reports"
            />
          </section>

          {/* Device Change Log */}
          <section>
            <h2 className="text-lg font-heading font-semibold text-text-primary mb-3">
              Device Change Log
            </h2>
            <Table
              data={deviceLog}
              columns={deviceLogColumns}
              caption="Device change log table showing date, device, action, and actor."
              emptyStateTitle="No device changes recorded"
              emptyStateDescription="There are no device assignment or connection changes for this patient yet."
              emptyStateActionLabel="View live monitoring"
              emptyStateActionHref={`/doctor/patients/${id}/monitoring`}
            />
          </section>

          {/* Bottom navigation */}
          <div className="flex gap-3 justify-end pb-2">
            <Link href={`/doctor/patients/${id}/monitoring`}>
              <Button variant="outline">Live Monitoring</Button>
            </Link>
            <Link href="/doctor/reports">
              <Button variant="secondary">Generate Report</Button>
            </Link>
          </div>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
