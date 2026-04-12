'use client';

import { use, useState, useMemo } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LineChart } from '@/components/charts/LineChart';
import { AlertItem } from '@/components/medical/AlertItem';
import {
  mockPatients,
  mockDevices,
  generateHistoricalData,
} from '@/lib/api/mock/mockData';

// ── Static mock data for history page ────────────────────────────────────────

const historyAlerts = [
  {
    id: 'h1',
    message: 'Heart rate spike: 142 bpm',
    severity: 'critical' as const,
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60_000 - 14 * 60_000),
    acknowledged: true,
  },
  {
    id: 'h2',
    message: 'SpO2 dropped to 91% — supplemental O2 applied',
    severity: 'critical' as const,
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60_000 - 6 * 60 * 60_000),
    acknowledged: true,
  },
  {
    id: 'h3',
    message: 'Temperature 38.1 °C — possible early fever',
    severity: 'warning' as const,
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60_000 - 10 * 60 * 60_000),
    acknowledged: true,
  },
  {
    id: 'h4',
    message: 'Heart rate elevated: 112 bpm',
    severity: 'warning' as const,
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60_000 - 2 * 60 * 60_000),
    acknowledged: true,
  },
  {
    id: 'h5',
    message: 'All vitals within normal range',
    severity: 'info' as const,
    timestamp: new Date(Date.now() - 6 * 24 * 60 * 60_000 - 8 * 60 * 60_000),
    acknowledged: true,
  },
  {
    id: 'h6',
    message: 'Device DEV002 reconnected after brief outage',
    severity: 'info' as const,
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60_000 - 3 * 60 * 60_000),
    acknowledged: true,
  },
];

const mockReports = [
  {
    id: 'r1',
    date: '2026-04-10',
    type: 'Weekly Summary',
    generatedBy: 'Dr. Sarah Johnson',
  },
  {
    id: 'r2',
    date: '2026-04-03',
    type: 'Cardiac Assessment',
    generatedBy: 'Dr. Sarah Johnson',
  },
  {
    id: 'r3',
    date: '2026-03-27',
    type: 'Weekly Summary',
    generatedBy: 'Dr. Sarah Johnson',
  },
  {
    id: 'r4',
    date: '2026-03-20',
    type: 'Incident Report',
    generatedBy: 'Dr. Sarah Johnson',
  },
];

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function PatientHistoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const today = new Date().toISOString().slice(0, 10);
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60_000)
    .toISOString()
    .slice(0, 10);

  const [fromDate, setFromDate] = useState(sevenDaysAgo);
  const [toDate, setToDate] = useState(today);

  const patient = mockPatients.find((p) => p.id === id);
  const devices = mockDevices.filter((d) => d.assignedPatient === id);

  // Compute hours between from/to dates (min 1 h, max 720 h / 30 days)
  const rangeHours = useMemo(() => {
    const from = new Date(fromDate).getTime();
    const to = new Date(toDate).getTime();
    const hours = (to - from) / (1000 * 60 * 60);
    return Math.min(Math.max(hours, 1), 720);
  }, [fromDate, toDate]);

  const historicalData = useMemo(
    () => generateHistoricalData(id, rangeHours),
    [id, rangeHours]
  );

  const hrData = useMemo(
    () =>
      historicalData.map((d) => ({
        timestamp: new Date(d.timestamp),
        value: d.pulse_rate,
      })),
    [historicalData]
  );

  const spo2Data = useMemo(
    () =>
      historicalData.map((d) => ({
        timestamp: new Date(d.timestamp),
        value: d.spo2,
      })),
    [historicalData]
  );

  const tempData = useMemo(
    () =>
      historicalData.map((d) => ({
        timestamp: new Date(d.timestamp),
        value: d.temperature,
      })),
    [historicalData]
  );

  // Filter alerts to date range
  const filteredAlerts = useMemo(() => {
    const from = new Date(fromDate).getTime();
    const to = new Date(toDate + 'T23:59:59').getTime();
    return historyAlerts.filter((a) => {
      const t = a.timestamp.getTime();
      return t >= from && t <= to;
    });
  }, [fromDate, toDate]);

  // Device change log (static mock)
  const deviceLog = useMemo(
    () =>
      devices.flatMap((d) => [
        {
          id: `${d.id}-connect`,
          date: '2026-04-01',
          device: d.name,
          action: 'Connected',
          by: patient?.assignedDoctorName ?? 'System',
        },
      ]),
    [devices, patient]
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

          {/* Patient mini-header + date range */}
          <Card padding="md">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-navy to-sky-dark flex items-center justify-center text-white text-sm font-bold font-heading shadow-sm flex-shrink-0">
                  {getInitials(patient.name)}
                </div>
                <div>
                  <p className="font-semibold text-text-primary">
                    {patient.name}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <StatusBadge status={patient.status} />
                    <span className="text-xs text-text-muted">
                      {patient.condition} · Room {patient.roomNumber}
                    </span>
                  </div>
                </div>
              </div>

              {/* Date range selector */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium text-text-muted whitespace-nowrap">
                    From
                  </label>
                  <input
                    type="date"
                    value={fromDate}
                    max={toDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="h-9 px-3 rounded-lg border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium text-text-muted whitespace-nowrap">
                    To
                  </label>
                  <input
                    type="date"
                    value={toDate}
                    min={fromDate}
                    max={today}
                    onChange={(e) => setToDate(e.target.value)}
                    className="h-9 px-3 rounded-lg border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                  />
                </div>
                <Link href="/doctor/reports">
                  <Button variant="outline" size="sm">
                    Generate Report
                  </Button>
                </Link>
              </div>
            </div>
          </Card>

          {/* Historical Trend Charts */}
          <section>
            <h2 className="text-lg font-heading font-semibold text-text-primary mb-3">
              Historical Trends
            </h2>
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
                <LineChart
                  data={hrData}
                  color="#ef4444"
                  showArea
                  height={160}
                  normalRange={{ min: 60, max: 100 }}
                />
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
                <LineChart
                  data={spo2Data}
                  color="#3b82f6"
                  showArea
                  height={160}
                  normalRange={{ min: 94, max: 100 }}
                />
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
                <LineChart
                  data={tempData}
                  color="#f59e0b"
                  showArea
                  height={160}
                  normalRange={{ min: 36.5, max: 37.5 }}
                />
              </Card>
            </div>
          </section>

          {/* Alerts Timeline */}
          <section>
            <h2 className="text-lg font-heading font-semibold text-text-primary mb-3">
              Alerts Timeline
            </h2>
            <Card padding="md">
              {filteredAlerts.length === 0 ? (
                <div className="py-8 text-center">
                  <svg
                    className="w-10 h-10 text-text-muted mx-auto mb-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                  </svg>
                  <p className="text-text-muted text-sm">
                    No alerts in the selected date range.
                  </p>
                </div>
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
                      onAcknowledge={() => {}}
                    />
                  ))}
                </div>
              )}
            </Card>
          </section>

          {/* Reports List */}
          <section>
            <h2 className="text-lg font-heading font-semibold text-text-primary mb-3">
              Reports
            </h2>
            <Card padding="none">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-card-border bg-sky-pale">
                      <th className="px-5 py-3 text-left font-semibold text-text-primary rounded-tl-2xl">
                        Date
                      </th>
                      <th className="px-5 py-3 text-left font-semibold text-text-primary">
                        Type
                      </th>
                      <th className="px-5 py-3 text-left font-semibold text-text-primary hidden sm:table-cell">
                        Generated By
                      </th>
                      <th className="px-5 py-3 text-right font-semibold text-text-primary rounded-tr-2xl">
                        Download
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-card-border">
                    {mockReports.map((report) => (
                      <tr
                        key={report.id}
                        className="hover:bg-sky-pale transition-colors"
                      >
                        <td className="px-5 py-3 text-text-primary font-medium">
                          {formatDate(report.date)}
                        </td>
                        <td className="px-5 py-3 text-text-muted">
                          {report.type}
                        </td>
                        <td className="px-5 py-3 text-text-muted hidden sm:table-cell">
                          {report.generatedBy}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-dark hover:text-navy transition-colors"
                            onClick={() => {}}
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                              />
                            </svg>
                            PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </section>

          {/* Device Change Log */}
          <section>
            <h2 className="text-lg font-heading font-semibold text-text-primary mb-3">
              Device Change Log
            </h2>
            <Card padding="none">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-card-border bg-sky-pale">
                      <th className="px-5 py-3 text-left font-semibold text-text-primary rounded-tl-2xl">
                        Date
                      </th>
                      <th className="px-5 py-3 text-left font-semibold text-text-primary">
                        Device
                      </th>
                      <th className="px-5 py-3 text-left font-semibold text-text-primary">
                        Action
                      </th>
                      <th className="px-5 py-3 text-left font-semibold text-text-primary hidden sm:table-cell rounded-tr-2xl">
                        By
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-card-border">
                    {deviceLog.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-5 py-8 text-center text-text-muted"
                        >
                          No device changes recorded.
                        </td>
                      </tr>
                    ) : (
                      deviceLog.map((entry) => (
                        <tr
                          key={entry.id}
                          className="hover:bg-sky-pale transition-colors"
                        >
                          <td className="px-5 py-3 text-text-primary font-medium">
                            {formatDate(entry.date)}
                          </td>
                          <td className="px-5 py-3 text-text-muted">
                            {entry.device}
                          </td>
                          <td className="px-5 py-3">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                entry.action === 'Connected'
                                  ? 'bg-status-normal-bg text-normal'
                                  : entry.action === 'Disconnected'
                                    ? 'bg-status-critical-bg text-critical'
                                    : 'bg-sky-pale text-navy'
                              }`}
                            >
                              {entry.action}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-text-muted hidden sm:table-cell">
                            {entry.by}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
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
