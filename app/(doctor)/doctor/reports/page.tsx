'use client';

import { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Table, type Column } from '@/components/ui/Table';
import { useToast } from '@/components/notifications/ToastProvider';
import {
  Skeleton,
  SkeletonChart,
  SkeletonTable,
} from '@/components/notifications/Skeleton';
import { EmptyState } from '@/components/notifications/EmptyState';
import { usePatientStore } from '@/lib/stores/patientStore';
import { useAuthStore } from '@/lib/stores/authStore';
import {
  computeReportData,
  formatReportPeriod,
  type ReportData,
  type ReportOptions,
  type AlertEntry,
} from '@/lib/utils/reportGenerator';
import { apiClient } from '@/lib/api/client';

// == Dynamic import to keep @react-pdf/renderer out of SSR ====================
const PDFDownloadButton = dynamic(
  () =>
    import('@/components/reports/PDFDownloadButton').then(
      (m) => m.PDFDownloadButton,
    ),
  {
    ssr: false,
    loading: () => (
      <span className="inline-flex min-w-[10rem] items-center rounded-xl border border-card-border bg-surface px-4 py-2.5">
        <Skeleton className="h-4 w-full max-w-[7rem]" />
      </span>
    ),
  },
);

// == Recent reports entry type ================================================
type RecentReport = { id: string; patientId: string; patient: string; type: string; date: string; size: string };

const DEFAULT_REPORT_TODAY = new Date().toISOString().slice(0, 10);
const DEFAULT_REPORT_FROM = new Date(new Date().getTime() - 7 * 24 * 60 * 60_000).toISOString().slice(0, 10);

// == Helpers ==================================================================

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

// == Preview Modal ============================================================

function ReportPreview({
  data,
  onClose,
}: {
  data: ReportData;
  onClose: () => void;
}) {
  const { patient, vitals, alerts, options } = data;
  const period = formatReportPeriod(data.dateFrom, data.dateTo);

  const severityStyle: Record<string, string> = {
    critical: 'text-critical bg-critical-bg border-critical/20',
    warning:  'text-warning bg-warning-bg border-warning/20',
    info:     'text-sky-dark bg-sky-pale border-sky/40',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-surface rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-card-border">
        {/* Modal header */}
        <div className="sticky top-0 bg-surface border-b border-card-border px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
          <div>
            <h2 className="font-heading font-bold text-text-primary text-lg">Report Preview</h2>
            <p className="text-sm text-text-muted">{patient.name} · {period}</p>
          </div>
          <div className="flex items-center gap-3">
            <PDFDownloadButton data={data} />
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-sky-pale text-text-muted hover:text-text-primary transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Patient info */}
          <div className="bg-sky-pale rounded-xl p-4 border border-card-border grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Patient', value: patient.name },
              { label: 'ID', value: patient.id },
              { label: 'Condition', value: patient.condition },
              { label: 'Contact', value: patient.contactNumber ?? 'N/A' },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-xs text-text-muted mb-0.5">{label}</p>
                <p className="text-sm font-semibold text-text-primary">{value}</p>
              </div>
            ))}
          </div>

          {/* Vitals summary */}
          <div>
            <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider mb-3 pb-2 border-b border-card-border">
              Vitals Summary
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {options.includeHR && (
                <div className="bg-critical-bg rounded-xl p-4 border border-critical/20">
                  <p className="text-xs text-text-muted mb-1">Heart Rate</p>
                  <p className="text-2xl font-heading font-bold text-text-primary">
                    {vitals.hr.avg} <span className="text-sm font-normal text-text-muted">bpm avg</span>
                  </p>
                  <div className="flex gap-4 mt-2 text-xs text-text-muted">
                    <span>Min <strong className="text-text-primary">{vitals.hr.min}</strong></span>
                    <span>Max <strong className="text-text-primary">{vitals.hr.max}</strong></span>
                  </div>
                </div>
              )}
              {options.includeSpo2 && (
                <div className="bg-sky-pale rounded-xl p-4 border border-sky/30">
                  <p className="text-xs text-text-muted mb-1">SpO2</p>
                  <p className="text-2xl font-heading font-bold text-text-primary">
                    {vitals.spo2.avg}<span className="text-sm font-normal text-text-muted">% avg</span>
                  </p>
                  <div className="flex gap-4 mt-2 text-xs text-text-muted">
                    <span>Min <strong className="text-text-primary">{vitals.spo2.min}%</strong></span>
                    <span>Max <strong className="text-text-primary">{vitals.spo2.max}%</strong></span>
                  </div>
                </div>
              )}
              {options.includeTemp && (
                <div className="bg-warning-bg rounded-xl p-4 border border-warning/20">
                  <p className="text-xs text-text-muted mb-1">Temperature</p>
                  <p className="text-2xl font-heading font-bold text-text-primary">
                    {vitals.temp.avg}<span className="text-sm font-normal text-text-muted">°C avg</span>
                  </p>
                  <div className="flex gap-4 mt-2 text-xs text-text-muted">
                    <span>Min <strong className="text-text-primary">{vitals.temp.min}°C</strong></span>
                    <span>Max <strong className="text-text-primary">{vitals.temp.max}°C</strong></span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Alerts */}
          {options.includeAlerts && (
            <div>
              <h3 className="text-sm font-semibold text-text-primary uppercase tracking-wider mb-3 pb-2 border-b border-card-border">
                Alerts &amp; Anomalies
                <span className="ml-2 text-xs font-normal normal-case text-text-muted">
                  ({alerts.length} in period)
                </span>
              </h3>
              {alerts.length === 0 ? (
                <EmptyState
                  title="No alerts in this period"
                  description="This report range has no alert activity to include."
                  actionLabel="Close preview"
                  onAction={onClose}
                  className="shadow-none"
                />
              ) : (
                <div className="space-y-2">
                  {alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="flex items-start gap-3 p-3 rounded-xl border bg-surface"
                    >
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold border ${severityStyle[alert.severity]}`}>
                        {alert.severity.toUpperCase()}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-text-primary">{alert.message}</p>
                        <p className="text-xs text-text-muted mt-0.5">
                          {alert.timestamp.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
                        </p>
                      </div>
                      {alert.acknowledged && (
                        <span className="text-xs text-normal font-medium whitespace-nowrap">Ack</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Footer info */}
          <div className="pt-3 border-t border-card-border flex items-center justify-between text-xs text-text-muted">
            <span>Generated: {data.generatedAt}</span>
            <span className="font-medium text-navy">MediPulse - Confidential</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// == Main Page ================================================================

export default function DoctorReportsPage() {
  const { patients, fetchPatients } = usePatientStore();
  const { user } = useAuthStore();
  useEffect(() => {
    const doctorId = user?.domainId;
    const userId   = !doctorId && user?.id && /^\d+$/.test(user.id) ? user.id : undefined;
    if (!doctorId && !userId) return;
    fetchPatients(doctorId, userId);
  }, [fetchPatients, user?.domainId, user?.id]);
  const toast = useToast();
  const [selectedPatient, setSelectedPatient] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [includeHR, setIncludeHR] = useState(true);
  const [includeSpo2, setIncludeSpo2] = useState(true);
  const [includeTemp, setIncludeTemp] = useState(true);
  const [includeAlerts, setIncludeAlerts] = useState(true);
  const [includeCharts, setIncludeCharts] = useState(true);

  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [activeRecentReportId, setActiveRecentReportId] = useState<string | null>(null);
  const [recentReports, setRecentReports] = useState<RecentReport[]>([]);

  const reportFilters = useMemo(
    () => [
      ...(includeHR ? ['heart-rate'] : []),
      ...(includeSpo2 ? ['spo2'] : []),
      ...(includeTemp ? ['temperature'] : []),
      ...(includeCharts ? ['trend-charts'] : []),
      ...(includeAlerts ? ['alerts'] : []),
    ],
    [includeAlerts, includeCharts, includeHR, includeSpo2, includeTemp],
  );

  const selectedPatientObj = useMemo(
    () => patients.find((p) => p.id === selectedPatient),
    [patients, selectedPatient],
  );

  const isReady = !!selectedPatient && (includeHR || includeSpo2 || includeTemp);

  const handleGenerate = async () => {
    if (!selectedPatientObj) {
      toast.error('Patient required', 'Select a patient before generating a report.');
      return;
    }

    try {
      setIsGenerating(true);
      setReportData(null);

      const [historicalData, rawAlerts] = await Promise.all([
        apiClient.getVitals(selectedPatient, 288),
        apiClient.getAlerts(selectedPatient),
      ]);

      const alerts: AlertEntry[] = rawAlerts.map((a) => ({
        id: a.id,
        message: a.message,
        severity: a.severity,
        timestamp: a.timestamp instanceof Date ? a.timestamp : new Date(a.timestamp),
        acknowledged: a.acknowledged,
      }));

      const options: ReportOptions = { includeHR, includeSpo2, includeTemp, includeAlerts, includeCharts };
      const data = computeReportData(
        selectedPatientObj, historicalData, alerts,
        dateFrom || DEFAULT_REPORT_FROM, dateTo || DEFAULT_REPORT_TODAY, options,
      );

      setReportData(data);
      // Add to recent reports session list
      const sections = [
        ...(includeHR ? ['HR'] : []),
        ...(includeSpo2 ? ['SpO2'] : []),
        ...(includeTemp ? ['Temp'] : []),
        ...(includeAlerts ? ['Alerts'] : []),
      ].join(', ') || 'Full';
      setRecentReports((prev) => [
        {
          id: `${selectedPatient}-${Date.now()}`,
          patientId: selectedPatient,
          patient: selectedPatientObj.name,
          type: `${sections} Report`,
          date: new Date().toISOString().slice(0, 10),
          size: `${data.totalReadings} readings`,
        },
        ...prev,
      ]);
      toast.success('Report generated', `${data.patient.name}'s report is ready to preview or download.`);
    } catch {
      toast.error('Report generation failed', 'The report could not be generated. Try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRecentDownload = async (patientId: string) => {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) {
      toast.error('Report unavailable', 'The selected report could not be opened.');
      return;
    }
    try {
      setActiveRecentReportId(patientId);

      const [hist, rawAlerts] = await Promise.all([
        apiClient.getVitals(patientId, 288),
        apiClient.getAlerts(patientId),
      ]);

      const alerts: AlertEntry[] = rawAlerts.map((a) => ({
        id: a.id,
        message: a.message,
        severity: a.severity,
        timestamp: a.timestamp instanceof Date ? a.timestamp : new Date(a.timestamp),
        acknowledged: a.acknowledged,
      }));

      const data = computeReportData(
        patient, hist, alerts, '', '',
        { includeHR: true, includeSpo2: true, includeTemp: true, includeAlerts: true, includeCharts: true },
      );
      setReportData(data);
      setShowPreview(true);
      toast.info('Report opened', `${patient.name}'s recent report is ready to review.`);
    } catch {
      toast.error('Report unavailable', 'The selected report could not be opened.');
    } finally {
      setActiveRecentReportId(null);
    }
  };

  const recentReportColumns: Column<RecentReport>[] = [
    {
      key: 'patient',
      header: 'Patient',
      sortable: true,
      render: (report) => (
        <div className="space-y-1">
          <p className="font-medium text-text-primary">{report.patient}</p>
          <p className="font-mono text-xs text-text-muted">{report.patientId}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Report Type',
      sortable: true,
      render: (report) => <span className="text-text-secondary">{report.type}</span>,
    },
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (report) => <span className="text-text-secondary">{formatDate(report.date)}</span>,
    },
    {
      key: 'size',
      header: 'Size',
      sortable: true,
      render: (report) => <span className="text-text-secondary">{report.size}</span>,
    },
    {
      key: 'action',
      header: 'Action',
      className: 'text-right',
      render: (report) => (
        <button
          onClick={() => handleRecentDownload(report.patientId)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-dark transition-colors hover:text-text-primary"
        >
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Download
        </button>
      ),
    },
  ];

  return (
    <RoleLayout allowedRole="doctor">
      <DashboardShell title="Reports">
        <div className="space-y-6 max-w-5xl mx-auto">

          {/* Generate New Report */}
          <Card variant="elevated" padding="lg">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-xl bg-navy/10 flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="font-heading font-semibold text-lg text-text-primary">Generate New Report</h2>
                <p className="text-sm text-text-muted">Select a patient and date range to generate a PDF health report</p>
              </div>
            </div>

            {/* Patient + date range */}
            <div className="grid sm:grid-cols-3 gap-4 mb-5">
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">
                  Patient <span className="text-critical">*</span>
                </label>
                <select
                  value={selectedPatient}
                  onChange={(e) => { setSelectedPatient(e.target.value); setReportData(null); }}
                  className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                >
                  <option value="">Select patient...</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">From</label>
                <input
                  type="date"
                  value={dateFrom || DEFAULT_REPORT_FROM}
                  onChange={(e) => setDateFrom(e.target.value)}
                  max={DEFAULT_REPORT_TODAY}
                  className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">To</label>
                <input
                  type="date"
                  value={dateTo || DEFAULT_REPORT_TODAY}
                  onChange={(e) => setDateTo(e.target.value)}
                  max={DEFAULT_REPORT_TODAY}
                  className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                />
              </div>
            </div>

            {/* Include options */}
            <div className="mb-5">
              <p className="text-sm font-semibold text-text-primary mb-3">Include in Report</p>
              <SegmentedControl
                multiple
                ariaLabel="Report sections"
                value={reportFilters}
                onChange={(nextFilters) => {
                  setIncludeHR(nextFilters.includes('heart-rate'));
                  setIncludeSpo2(nextFilters.includes('spo2'));
                  setIncludeTemp(nextFilters.includes('temperature'));
                  setIncludeCharts(nextFilters.includes('trend-charts'));
                  setIncludeAlerts(nextFilters.includes('alerts'));
                }}
                options={[
                  { value: 'heart-rate', label: 'Heart Rate' },
                  { value: 'spo2', label: 'SpO2' },
                  { value: 'temperature', label: 'Temperature' },
                  { value: 'trend-charts', label: 'Trend Charts' },
                  { value: 'alerts', label: 'Alerts' },
                ]}
                className="w-full"
              />
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3 justify-end">
              {reportData && !isGenerating && (
                <button
                  onClick={() => setShowPreview(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-card-border bg-surface text-text-primary hover:bg-sky-pale transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  Preview
                </button>
              )}
              {reportData && !isGenerating && (
                <PDFDownloadButton data={reportData} />
              )}
              <Button
                variant="primary"
                onClick={handleGenerate}
                isLoading={isGenerating}
                disabled={!isReady || isGenerating}
                aria-busy={isGenerating}
              >
                {isGenerating ? 'Generating...' : reportData ? 'Regenerate' : 'Generate Report'}
              </Button>
            </div>
            {isGenerating && (
              <div
                className="mt-5 rounded-2xl border border-card-border bg-surface p-4 sm:p-5"
                role="status"
                aria-live="polite"
                aria-label="Generating report preview"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-4 w-64 max-w-full" />
                  </div>
                  <Skeleton className="h-9 w-28 rounded-xl" />
                </div>
                <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
                  <SkeletonChart className="min-h-[14rem]" />
                  <div className="space-y-3">
                    <Skeleton className="h-12 w-full rounded-xl" />
                    <Skeleton className="h-12 w-full rounded-xl" />
                    <Skeleton className="h-12 w-full rounded-xl" />
                  </div>
                </div>
              </div>
            )}
          </Card>

          {/* Report ready strip */}
          {reportData && !isGenerating && (
            <div className="flex items-center gap-4 px-5 py-4 rounded-2xl bg-normal/10 border border-normal/20">
              <div className="w-8 h-8 rounded-full bg-normal/20 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-normal" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-normal">Report ready</p>
                <p className="text-xs text-text-muted truncate">
                  {reportData.patient.name} · {formatReportPeriod(reportData.dateFrom, reportData.dateTo)} · {reportData.totalReadings} readings
                </p>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <button onClick={() => setShowPreview(true)} className="text-xs text-navy font-semibold hover:underline">
                  Preview
                </button>
                <PDFDownloadButton data={reportData} />
              </div>
            </div>
          )}

          {/* Recent Reports */}
          <Card padding="none">
            <div className="px-5 py-4 sm:px-7 border-b border-card-border flex items-center justify-between">
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-heading font-semibold text-text-primary">Recent Reports</h2>
                <p className="text-sm leading-6 text-text-secondary">Previously generated patient health reports.</p>
              </div>
              <span className="text-xs text-text-muted font-medium">{recentReports.length} reports</span>
            </div>

            {/* Desktop */}
            <div className="hidden sm:block px-1">
              {isGenerating ? (
                <div className="p-5">
                  <SkeletonTable rows={4} columns={5} />
                </div>
              ) : (
                <Table
                  data={recentReports}
                  columns={recentReportColumns}
                  caption="Recent reports table showing patient, report type, date, size, and action."
                />
              )}
            </div>

            {/* Mobile */}
            <div className="sm:hidden divide-y divide-card-border">
              {recentReports.map((r) => (
                <div key={r.id} className="px-5 py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-medium text-text-primary truncate">{r.patient}</p>
                    <p className="text-xs text-text-muted">{r.type} · {formatDate(r.date)}</p>
                  </div>
                  <button
                    onClick={() => handleRecentDownload(r.patientId)}
                    disabled={activeRecentReportId === r.patientId}
                    aria-busy={activeRecentReportId === r.patientId}
                    className="flex-shrink-0 text-xs font-semibold text-navy flex items-center gap-1 disabled:opacity-60"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    {activeRecentReportId === r.patientId ? 'Loading...' : 'Download'}
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Preview Modal */}
        {showPreview && reportData && (
          <ReportPreview data={reportData} onClose={() => setShowPreview(false)} />
        )}
      </DashboardShell>
    </RoleLayout>
  );
}
