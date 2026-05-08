'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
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
import { Skeleton } from '@/components/notifications/Skeleton';
import { usePatientStore } from '@/lib/stores/patientStore';
import { useDeviceStore } from '@/lib/stores/deviceStore';
import { apiClient } from '@/lib/api/client';
import type { VitalUpdate } from '@/lib/stores/vitalStore';
import type { LiveAlert } from '@/lib/stores/alertStore';
import { getInitials } from '@/lib/utils/getInitials';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

const DEFAULT_TODAY      = new Date().toISOString().slice(0, 10);
const DEFAULT_WEEK_AGO   = new Date(Date.now() - 7  * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const DEFAULT_MONTH_AGO  = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

interface ReportRow { id: string; date: string; type: string; generatedBy: string; }

interface DeviceLogEntry { id: string; date: string; device: string; action: string; by: string; }

export default function PatientHistoryPage() {
  const { id } = useParams<{ id: string }>();

  // ── Vitals section: date-range picker (same as patient my-health) ──────────
  const [vitalsFrom, setVitalsFrom] = useState(DEFAULT_WEEK_AGO);
  const [vitalsTo,   setVitalsTo]   = useState(DEFAULT_TODAY);
  const resetVitalsRange = useCallback(() => { setVitalsFrom(DEFAULT_WEEK_AGO); setVitalsTo(DEFAULT_TODAY); }, []);

  // ── Alerts section: date-range picker ────────────────────────────────────
  const [alertFrom, setAlertFrom] = useState(DEFAULT_WEEK_AGO);
  const [alertTo,   setAlertTo]   = useState(DEFAULT_TODAY);
  const resetAlertRange = useCallback(() => { setAlertFrom(DEFAULT_WEEK_AGO); setAlertTo(DEFAULT_TODAY); }, []);

  // ── Reports section: date-range picker ───────────────────────────────────
  const [reportFrom, setReportFrom] = useState(DEFAULT_MONTH_AGO);
  const [reportTo,   setReportTo]   = useState(DEFAULT_TODAY);
  const resetReportRange = useCallback(() => { setReportFrom(DEFAULT_MONTH_AGO); setReportTo(DEFAULT_TODAY); }, []);

  const { getById: getPatient, fetchPatients } = usePatientStore();
  const { devices: allDevices, fetchDevices } = useDeviceStore();
  useEffect(() => { fetchPatients(); fetchDevices(); }, [fetchPatients, fetchDevices]);

  const patient = getPatient(id);

  const devices = useMemo(
    () => allDevices.filter((d) => d.assignedPatient === patient?.id),
    [allDevices, patient?.id],
  );

  const [allVitals, setAllVitals] = useState<VitalUpdate[]>([]);
  const [vitalsLoading, setVitalsLoading] = useState(false);
  const [allAlerts, setAllAlerts] = useState<LiveAlert[]>([]);

  const fetchData = useCallback(async () => {
    if (!patient ) return;
    setVitalsLoading(true);
    try {
      const [vitals, alerts] = await Promise.all([
        apiClient.getVitals(patient.id, 500),
        apiClient.getAlerts(patient.id),
      ]);
      setAllVitals(vitals);
      setAllAlerts(alerts);
    } catch { /* keep existing */ }
    finally { if (vitalsLoading) setVitalsLoading(false); }
  }, [patient, vitalsLoading]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Poll alerts every 30s
  useEffect(() => {
    const timer = setInterval(() => {
      apiClient.getAlerts(id).then(setAllAlerts).catch(() => {});
    }, 30_000);
    return () => clearInterval(timer);
  }, [id]);

  const handleAcknowledge = useCallback(async (alertId: string) => {
    await apiClient.acknowledgeAlert(alertId);
    setAllAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a)));
  }, []);

  // Device log — same as patient my-health: built from assigned devices
  const deviceLog = useMemo<DeviceLogEntry[]>(
    () => devices.flatMap((d) => [{
      id: `${d.id}-connect`,
      date: d.lastSync?.slice(0, 10) ?? DEFAULT_TODAY,
      device: d.name,
      action: 'Connected',
      by: patient?.assignedDoctorName ?? 'System',
    }]),
    [devices, patient],
  );

  // Filter vitals to date range
  const historicalData = useMemo(() => {
    const from = new Date(vitalsFrom).getTime();
    const to   = new Date(vitalsTo + 'T23:59:59').getTime();
    return allVitals.filter((d) => {
      const t = new Date(d.timestamp).getTime();
      return t >= from && t <= to;
    });
  }, [allVitals, vitalsFrom, vitalsTo]);

  const hrData   = useMemo(() => historicalData.map((d) => ({ timestamp: new Date(d.timestamp), value: d.pulse_rate })), [historicalData]);
  const spo2Data = useMemo(() => historicalData.map((d) => ({ timestamp: new Date(d.timestamp), value: d.spo2 })), [historicalData]);
  const tempData = useMemo(() => historicalData.map((d) => ({ timestamp: new Date(d.timestamp), value: d.temperature })), [historicalData]);

  // Filter alerts to date range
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
      { key: 'date',        header: 'Date',         sortable: true, render: (r) => <span className="font-medium text-text-primary">{formatDate(r.date)}</span> },
      { key: 'type',        header: 'Type',         sortable: true, render: (r) => <span className="text-text-secondary">{r.type}</span> },
      { key: 'generatedBy', header: 'Generated By', sortable: true, className: 'hidden sm:table-cell', render: (r) => <span className="text-text-secondary">{r.generatedBy}</span> },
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
    [],
  );

  const deviceLogColumns = useMemo<Column<DeviceLogEntry>[]>(
    () => [
      { key: 'date',   header: 'Date',   sortable: true, render: (e) => <span className="font-medium text-text-primary">{formatDate(e.date)}</span> },
      { key: 'device', header: 'Device', sortable: true, render: (e) => <span className="text-text-secondary">{e.device}</span> },
      {
        key: 'action',
        header: 'Action',
        sortable: true,
        render: (e) => (
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
            e.action === 'Connected'    ? 'bg-normal-bg text-normal' :
            e.action === 'Disconnected' ? 'bg-critical-bg text-critical' :
                                          'bg-sky-pale text-navy'
          }`}>{e.action}</span>
        ),
      },
      { key: 'by', header: 'By', sortable: true, className: 'hidden sm:table-cell', render: (e) => <span className="text-text-secondary">{e.by}</span> },
    ],
    [],
  );

  if (!patient) {
    return (
      <RoleLayout allowedRole="doctor">
        <DashboardShell title="Patient Not Found">
          <div className="text-center py-20">
            <p className="text-text-muted text-lg mb-5">Patient <span className="font-mono font-medium">{id}</span> was not found.</p>
            <Link href="/doctor/patients"><Button variant="secondary">Back to Patients</Button></Link>
          </div>
        </DashboardShell>
      </RoleLayout>
    );
  }

  return (
    <RoleLayout allowedRole="doctor">
      <DashboardShell title={`History — ${patient.name}`}>
        <div className="space-y-5 max-w-5xl mx-auto">
          {/* Back navigation */}
          <Link href={`/doctor/patients/${id}`} className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text-primary transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Overview
          </Link>

          {/* Patient mini-header + date range */}
          <Card padding="md">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-navy to-sky-dark flex items-center justify-center text-on-brand text-sm font-bold font-heading shadow-sm flex-shrink-0">
                  {getInitials(patient.name)}
                </div>
                <div>
                  <p className="font-semibold text-text-primary">{patient.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <StatusBadge status={patient.status} />
                    <span className="text-xs text-text-muted">{patient.condition}</span>
                  </div>
                </div>
              </div>
              <Link href="/doctor/reports"><Button variant="outline" size="sm">Generate Report</Button></Link>
            </div>
          </Card>

          {/* Historical Trend Charts */}
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <h2 className="text-lg font-heading font-semibold text-text-primary">Historical Trends</h2>
              <div className="flex flex-wrap items-center gap-2">
                <label className="text-sm font-medium text-text-muted whitespace-nowrap">From</label>
                <input
                  type="date"
                  value={vitalsFrom}
                  max={vitalsTo}
                  onChange={(e) => setVitalsFrom(e.target.value)}
                  className="h-8 px-3 rounded-lg border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                />
                <label className="text-sm font-medium text-text-muted whitespace-nowrap">To</label>
                <input
                  type="date"
                  value={vitalsTo}
                  min={vitalsFrom}
                  max={DEFAULT_TODAY}
                  onChange={(e) => setVitalsTo(e.target.value)}
                  className="h-8 px-3 rounded-lg border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                />
                <button onClick={resetVitalsRange} className="text-xs text-sky hover:text-navy font-medium transition-colors whitespace-nowrap">
                  Last 7 days
                </button>
              </div>
            </div>
            {vitalsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-48 w-full rounded-2xl" />
                <Skeleton className="h-48 w-full rounded-2xl" />
                <Skeleton className="h-48 w-full rounded-2xl" />
              </div>
            ) : historicalData.length === 0 ? (
              <Card padding="md">
                <EmptyState
                  title="No vitals data in this date range"
                  description="Try widening the date range to see historical readings."
                  actionLabel="Reset date range"
                  onAction={resetVitalsRange}
                  className="shadow-none"
                />
              </Card>
            ) : (
              <div className="space-y-4">
                <Card padding="md">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-text-primary">Heart Rate</h3>
                    <span className="text-xs text-text-muted">Normal: 60–100 bpm</span>
                  </div>
                  <LineChart data={hrData} color="var(--color-chart-primary)" showArea height={160} normalRange={{ min: 60, max: 100 }} showDots={false} />
                </Card>
                <Card padding="md">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-text-primary">Oxygen Level (SpO2)</h3>
                    <span className="text-xs text-text-muted">Normal: 94–100%</span>
                  </div>
                  <LineChart data={spo2Data} color="var(--color-chart-secondary)" showArea height={160} normalRange={{ min: 94, max: 100 }} showDots={false} />
                </Card>
                <Card padding="md">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-text-primary">Temperature</h3>
                    <span className="text-xs text-text-muted">Normal: 36.5–37.5 °C</span>
                  </div>
                  <LineChart data={tempData} color="var(--color-chart-tertiary)" showArea height={160} normalRange={{ min: 36.5, max: 37.5 }} showDots={false} />
                </Card>
              </div>
            )}
          </section>

          {/* Alerts Timeline */}
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <h2 className="text-lg font-heading font-semibold text-text-primary">Alerts Timeline</h2>
              <div className="flex flex-wrap items-center gap-2">
                <label className="text-sm font-medium text-text-muted whitespace-nowrap">From</label>
                <input type="date" value={alertFrom} max={alertTo} onChange={(e) => setAlertFrom(e.target.value)} className="h-8 px-3 rounded-lg border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
                <label className="text-sm font-medium text-text-muted whitespace-nowrap">To</label>
                <input type="date" value={alertTo} min={alertFrom} max={DEFAULT_TODAY} onChange={(e) => setAlertTo(e.target.value)} className="h-8 px-3 rounded-lg border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
                <button onClick={resetAlertRange} className="text-xs text-sky hover:text-navy font-medium transition-colors whitespace-nowrap">Last 7 days</button>
              </div>
            </div>
            <Card padding="md">
              {filteredAlerts.length === 0 ? (
                <EmptyState title="No alerts in this date range" description="Try widening the range to review older incidents." actionLabel="Reset to last 7 days" onAction={resetAlertRange} className="shadow-none" />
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
                <input type="date" value={reportFrom} max={reportTo} onChange={(e) => setReportFrom(e.target.value)} className="h-8 px-3 rounded-lg border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
                <label className="text-sm font-medium text-text-muted whitespace-nowrap">To</label>
                <input type="date" value={reportTo} min={reportFrom} max={DEFAULT_TODAY} onChange={(e) => setReportTo(e.target.value)} className="h-8 px-3 rounded-lg border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
                <button onClick={resetReportRange} className="text-xs text-sky hover:text-navy font-medium transition-colors whitespace-nowrap">Last 30 days</button>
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

          {/* Device Log — same source as patient my-health */}
          <Card padding="none">
            <div className="px-5 py-4 sm:px-7 border-b border-card-border flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-heading font-semibold text-text-primary">Device Log</h2>
                <p className="text-sm leading-6 text-text-secondary">Connection and assignment history for devices assigned to this patient.</p>
              </div>
              <span className="text-xs text-text-muted font-medium">{deviceLog.length} entries</span>
            </div>
            <div className="px-1">
              <Table
                data={deviceLog}
                columns={deviceLogColumns}
                caption="Device log showing date, device, action, and actor."
                emptyStateTitle="No device log entries"
                emptyStateDescription="No devices have been connected or assigned to this patient yet."
                emptyStateActionLabel="Back to overview"
                emptyStateActionHref={`/doctor/patients/${id}`}
              />
            </div>
          </Card>

          {/* Back to overview */}
          <div className="flex justify-start">
            <Link href={`/doctor/patients/${id}`} className="ui-button-base ui-button-ghost min-h-10 px-3 text-sm">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Overview
            </Link>
          </div>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
