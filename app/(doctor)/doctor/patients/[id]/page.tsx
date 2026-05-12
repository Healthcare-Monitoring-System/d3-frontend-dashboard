'use client';

// Stable empty array — keeps Zustand selector reference-stable when key is absent
const EMPTY_VITALS: never[] = [];

import { use, useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { VitalsGrid } from '@/components/medical/VitalsGrid';
import type { VitalData } from '@/components/medical/VitalsGrid';
import { VitalSparkCard } from '@/components/charts/VitalSparkCard';
import { DeviceStatusCard } from '@/components/medical/DeviceStatusCard';
import { AlertItem } from '@/components/medical/AlertItem';
import { EmptyState } from '@/components/notifications/EmptyState';
import { usePatientStore } from '@/lib/stores/patientStore';
import { useDeviceStore } from '@/lib/stores/deviceStore';
import { useVitalStore } from '@/lib/stores/vitalStore';
import { useRiskStore } from '@/lib/stores/riskStore';
import { riskLevelToSeverity, type RiskInfo } from '@/lib/types/risk';
import { getInitials } from '@/lib/utils/getInitials';
import { toVitalData } from '@/lib/utils/vitals';
import { apiClient } from '@/lib/api/client';
import type { VitalUpdate } from '@/lib/stores/vitalStore';
import type { LiveAlert } from '@/lib/stores/alertStore';

/** Inline card showing a single risk prediction (current or future) */
function RiskCard({ label, subtitle, risk }: { label: string; subtitle: string; risk: RiskInfo | null | undefined }) {
  const severity = riskLevelToSeverity(risk?.riskLevel);
  const colorMap: Record<string, string> = {
    normal:   'text-emerald-400 bg-emerald-500/10 ring-1 ring-emerald-500/20',
    warning:  'text-amber-400  bg-amber-500/10  ring-1 ring-amber-500/20',
    critical: 'text-red-400    bg-red-500/10    ring-1 ring-red-500/20',
  };
  const dotMap: Record<string, string> = {
    normal: 'bg-emerald-400', warning: 'bg-amber-400', critical: 'bg-red-400',
  };
  const labelMap: Record<string, string> = {
    normal: 'Normal', warning: 'Warning', critical: 'Critical',
  };
  return (
    <Card padding="md">
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-sm font-semibold text-text-primary">{label}</p>
          <p className="text-xs text-text-muted">{subtitle}</p>
        </div>
        {risk ? (
          <div className="flex items-center gap-4">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold ${colorMap[severity]}`}>
              <span className={`h-2 w-2 rounded-full ${dotMap[severity]}`} />
              {labelMap[severity]}
            </span>
            {risk.riskScore != null && (
              <div>
                <p className="text-2xl font-bold text-text-primary leading-none">
                  {(risk.riskScore * 100).toFixed(1)}%
                </p>
                <p className="text-xs text-text-muted mt-0.5">Risk score</p>
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-text-muted py-1">No prediction data yet</p>
        )}
        {risk?.ts && (
          <p className="text-[11px] text-text-muted/70">
            Updated {new Date(risk.ts).toLocaleTimeString()}
          </p>
        )}
      </div>
    </Card>
  );
}

export default function PatientOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const { getById: getPatient, fetchPatients } = usePatientStore();
  const { devices: allDevices, fetchDevices } = useDeviceStore();
  useEffect(() => { fetchPatients(); fetchDevices(); }, [fetchPatients, fetchDevices]);

  const patient = getPatient(id);
  const devices = allDevices.filter((d) => d.assignedPatient === id);

  // Poll device status every 30 s (real-time handled by Socket.IO / backend)
  useEffect(() => {
    const timer = setInterval(() => { fetchDevices(); }, 30_000);
    return () => clearInterval(timer);
  }, [fetchDevices]);

  // Real vitals from store (live) + API seed
  const liveVital    = useVitalStore((s) => s.vitals[id]);
  const vitalHistory  = useVitalStore((s) => s.history[id]) ?? EMPTY_VITALS;
  const [seedVitals, setSeedVitals] = useState<VitalUpdate[]>([]);
  useEffect(() => {
    // Fetch 288 rows (≈24 h at 1 reading/min) so the trend cards have enough history
    apiClient.getVitals(id, 288).then(setSeedVitals).catch(() => {});
  }, [id]);

  const rawSource = vitalHistory.length > 0 ? vitalHistory : seedVitals;
  // Filter out invalid sensor rows (all-zero readings from a disconnected device)
  const sparkSource = useMemo(
    () => rawSource.filter((d) => d.pulse_rate > 0 || d.spo2 > 0 || d.temperature > 0),
    [rawSource],
  );
  // Show only the last ~1 minute of readings (30 points × 2 s poll interval).
  // Pure slice — no Date.now() needed, satisfies react-hooks/purity.
  const displaySource = useMemo(
    () => sparkSource.slice(-30),
    [sparkSource],
  );
  const hrSparkData   = displaySource.map((d) => d.pulse_rate);
  const spo2SparkData = displaySource.map((d) => d.spo2);
  const tempSparkData = displaySource.map((d) => d.temperature);

  const vitals: VitalData | null = (() => {
    const isValidReading = (d: VitalUpdate) => d.pulse_rate > 0 || d.spo2 > 0;
    const validLive = liveVital && isValidReading(liveVital) ? liveVital : null;
    const validSeed = sparkSource.filter(isValidReading).slice(-1)[0] ?? null;
    const raw = validLive ?? validSeed;
    return raw ? toVitalData(raw) : null;
  })();

  // Patient alerts — fetched directly from DB by patient_id, kept live via per-patient realtime
  const [patientAlerts, setPatientAlerts] = useState<LiveAlert[]>([]);
  useEffect(() => {
    apiClient.getAlerts(id).then(setPatientAlerts).catch(() => {});
  }, [id]);

  // Risk predictions — fetched once on mount; kept live via `risk-update` socket events
  const patientRisk = useRiskStore((s) => s.risks[id]);
  useEffect(() => {
    apiClient.getPredictions([id])
      .then((data) => useRiskStore.getState().setRisks(data))
      .catch(() => {});
  }, [id]);

  // Poll patient alerts every 30 s
  useEffect(() => {
    const timer = setInterval(() => {
      apiClient.getAlerts(id).then(setPatientAlerts).catch(() => {});
    }, 30_000);
    return () => clearInterval(timer);
  }, [id]);

  const handleAcknowledge = useCallback(async (alertId: string) => {
    await apiClient.acknowledgeAlert(alertId);
    setPatientAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a)),
    );
  }, []);

  const { isLoading: patientsLoading } = usePatientStore();

  if (patientsLoading && !patient) {
    return (
      <RoleLayout allowedRole="doctor">
        <DashboardShell title="Loading…">
          <div className="space-y-4 animate-pulse">
            <div className="h-28 rounded-2xl bg-surface-muted" />
            <div className="h-48 rounded-2xl bg-surface-muted" />
            <div className="h-48 rounded-2xl bg-surface-muted" />
          </div>
        </DashboardShell>
      </RoleLayout>
    );
  }

  if (!patient) {
    return (
      <RoleLayout allowedRole="doctor">
        <DashboardShell title="Patient Not Found">
          <div className="text-center py-20">
            <svg
              className="w-14 h-14 text-text-muted mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
              />
            </svg>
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
      <DashboardShell title={patient.name}>
        <div className="space-y-5 max-w-7xl mx-auto">
          <Link
            href="/doctor/patients"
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
            Back to Patients
          </Link>

          <Card variant="elevated" padding="lg">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-navy to-sky-dark flex items-center justify-center text-on-brand text-xl font-bold font-heading flex-shrink-0 shadow-md">
                {getInitials(patient.name)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h1 className="text-2xl font-heading font-bold text-text-primary">
                    {patient.name}
                  </h1>
                  <StatusBadge status={patient.status} />
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-pale text-navy border border-sky">
                    {patient.condition}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-text-muted">
                  <span>
                    ID:{' '}
                    <span className="font-mono font-medium text-text-primary">
                      {patient.id}
                    </span>
                  </span>
                  <span>
                    Age:{' '}
                    <span className="font-medium text-text-primary">
                      {patient.age}
                    </span>
                  </span>
                  <span>
                    Gender:{' '}
                    <span className="font-medium text-text-primary capitalize">
                      {patient.gender}
                    </span>
                  </span>
                  <span>
                    Doctor:{' '}
                    <span className="font-medium text-text-primary">
                      {patient.assignedDoctorName}
                    </span>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 rounded-xl border border-card-border bg-surface-muted/40 p-2 lg:ml-auto">
                <Link href={`/doctor/patients/${id}/monitoring`}>
                  <Button variant="secondary" size="sm">
                    Live Monitoring
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push(`/doctor/messages?patientId=${id}`)}
                >
                  <svg className="w-4 h-4 mr-1.5 -ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                  Message
                </Button>
                <Link href="/doctor/reports">
                  <Button variant="outline" size="sm">
                    Generate Report
                  </Button>
                </Link>
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-heading font-semibold text-text-primary">
                  Current Vitals
                </h2>
                <p className="text-sm text-text-muted">
                  Live readings update automatically and use the same status treatment as the dashboard cards.
                </p>
              </div>
              {vitals ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-normal/20 bg-normal-bg px-3 py-1 text-xs font-medium text-normal">
                  <span className="h-2 w-2 rounded-full bg-status-normal animate-pulse" />
                  Live
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/20 bg-warning-bg px-3 py-1 text-xs font-medium text-warning">
                  <span className="h-2 w-2 rounded-full bg-status-warning" />
                  Device Disconnected
                </span>
              )}
            </div>
            {vitals ? (
              <VitalsGrid vitals={vitals} />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-1">
                {['Heart Rate', 'Blood Oxygen', 'Temperature', 'Motion'].map((label) => (
                  <div key={label} className="rounded-xl border border-card-border bg-surface px-4 py-4">
                    <p className="text-xs text-text-muted mb-2">{label}</p>
                    <p className="text-2xl font-bold text-text-muted">—</p>
                    <p className="text-xs text-text-muted mt-1">No signal</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Card padding="md">
            <CardHeader
              title="Recent Trends (last 1 min)"
              description="Live spark trends from the most recent 60 seconds of readings."
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              {[
                { label: 'Heart Rate', data: hrSparkData, color: 'var(--color-chart-primary)', unit: 'bpm', decimals: 0 },
                { label: 'SpO2', data: spo2SparkData, color: 'var(--color-chart-secondary)', unit: '%', decimals: 0 },
                { label: 'Temperature', data: tempSparkData, color: 'var(--color-chart-tertiary)', unit: '°C', decimals: 1 },
              ].map(({ label, data, color, unit, decimals }) => (
                <VitalSparkCard key={label} label={label} data={data} color={color} unit={unit} decimals={decimals} />
              ))}
            </div>
          </Card>

          {/* ── ML Risk Predictions ───────────────────────────────────────────── */}
          <div>
            <div className="mb-3">
              <h2 className="text-lg font-heading font-semibold text-text-primary">Risk Predictions</h2>
              <p className="text-sm text-text-muted">ML model output — current state (MLP) and short-term forecast (LSTM). Updates in real time.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <RiskCard
                label="Current Risk"
                subtitle="Based on present vitals (mlp_risk model)"
                risk={patientRisk?.currentRisk}
              />
              <RiskCard
                label="Future Risk"
                subtitle="Short-term trajectory forecast (lstm_risk model)"
                risk={patientRisk?.futureRisk}
              />
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-5 items-start">
            <div>
              <Card padding="md">
                <CardHeader
                  title={`Connected Devices (${devices.length})`}
                  description="Assigned devices and connection health for this patient."
                />
                {devices.length === 0 ? (
                  <EmptyState
                    title="No devices assigned"
                    description="Assign a monitoring device to start collecting live vitals for this patient."
                    actionLabel="View assignments"
                    actionHref="/admin/assignments"
                    className="shadow-none"
                  />
                ) : (
                  <div className="space-y-3">
                    {devices.map((device) => (
                      <DeviceStatusCard
                        key={device.id}
                        deviceName={device.name}
                        deviceType={device.type}
                        status={
                          device.status === 'connected' ? 'online' : 'offline'
                        }
                        lastSync={device.lastSync ?? new Date().toISOString()}
                        batteryLevel={device.batteryLevel}
                        className="shadow-none"
                      />
                    ))}
                  </div>
                )}
              </Card>
            </div>

            <div>
              <Card padding="md">
                <CardHeader
                  title="Recent Alerts"
                  description="The latest alert stream, grouped with the same surface and spacing rules as other detail sections."
                />
                {patientAlerts.length === 0 ? (
                  <EmptyState
                    title="No alerts"
                    description="No alerts recorded for this patient yet."
                    className="shadow-none"
                  />
                ) : (
                  <div className="space-y-2">
                    {patientAlerts.map((alert) => (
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
                <div className="mt-3 pt-3 border-t border-card-border">
                  <Link
                    href={`/doctor/patients/${id}/history`}
                    className="text-sm text-sky-dark hover:text-navy font-medium transition-colors"
                  >
                    View full alert history →
                  </Link>
                </div>
              </Card>
            </div>
          </div>

          {/* Bottom action strip */}
          <Card padding="md">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-text-primary">
                  Detailed Analysis
                </h3>
                <p className="text-sm text-text-muted mt-0.5">
                  Explore real-time charts, historical data and device health
                </p>
              </div>
              <div className="flex gap-3">
                <Link href={`/doctor/patients/${id}/history`}>
                  <Button variant="outline">View History</Button>
                </Link>
                <Link href={`/doctor/patients/${id}/monitoring`}>
                  <Button variant="secondary">Live Monitoring</Button>
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
