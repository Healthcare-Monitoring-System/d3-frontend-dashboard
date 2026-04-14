'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/StatCard';
import { VitalsGrid } from '@/components/medical/VitalsGrid';
import type { VitalData } from '@/components/medical/VitalsGrid';
import { SparkLine } from '@/components/charts/SparkLine';
import { DeviceStatusCard } from '@/components/medical/DeviceStatusCard';
import { useAuthStore } from '@/lib/stores/authStore';
import { getInitials } from '@/lib/utils/getInitials';
import { toVitalData } from '@/lib/utils/vitals';
import {
  mockPatients,
  mockDevices,
  generateVitalReading,
  generateHistoricalData,
} from '@/lib/api/mock/mockData';

const STATUS_CONFIG = {
  normal:   { label: 'All Clear',        bg: 'bg-normal-bg',   text: 'text-normal',   dot: 'bg-normal'   },
  warning:  { label: 'Needs Monitoring', bg: 'bg-warning-bg',  text: 'text-warning',  dot: 'bg-warning'  },
  critical: { label: 'Contact Doctor',   bg: 'bg-critical-bg', text: 'text-critical', dot: 'bg-critical' },
} as const;

export default function PatientDashboardPage() {
  const { user } = useAuthStore();

  const patient = useMemo(
    () => mockPatients.find((p) => p.id === user?.id) ?? mockPatients[0],
    [user]
  );

  const devices = useMemo(
    () => mockDevices.filter((d) => d.assignedPatient === patient.id),
    [patient.id]
  );

  const [vitals, setVitals] = useState<VitalData>(
    () => toVitalData(generateVitalReading(patient.id))
  );

  // Sparkline state — initialised from 24-hr history (single generateHistoricalData call), then live-appended every 2 s
  const SPARK_MAX = 50;
  const [[hrSparkData, spo2SparkData, tempSparkData], setSparkArrays] = useState<[number[], number[], number[]]>(() => {
    const hist = generateHistoricalData(patient.id, 24).filter((_, i) => i % 4 === 0);
    return [hist.map((d) => d.pulse_rate), hist.map((d) => d.spo2), hist.map((d) => d.temperature)];
  });

  // Live vitals + sparkline update every 2 s
  useEffect(() => {
    const interval = setInterval(() => {
      const raw = generateVitalReading(patient.id);
      setVitals(toVitalData(raw));
      setSparkArrays(([hr, spo2, temp]) => [
        [...hr.slice(-(SPARK_MAX - 1)),   raw.pulse_rate],
        [...spo2.slice(-(SPARK_MAX - 1)), raw.spo2],
        [...temp.slice(-(SPARK_MAX - 1)), raw.temperature],
      ]);
    }, 2000);
    return () => clearInterval(interval);
  }, [patient.id]);

  // Today's summary averages (8-hour window)
  const todayData = useMemo(
    () => generateHistoricalData(patient.id, 8),
    [patient.id]
  );
  const { avgHR, avgSpO2 } = useMemo(() => ({
    avgHR:   Math.round(todayData.reduce((s, d) => s + d.pulse_rate, 0) / todayData.length),
    avgSpO2: Math.round(todayData.reduce((s, d) => s + d.spo2,       0) / todayData.length),
  }), [todayData]);

  const status = STATUS_CONFIG[patient.status];
  const latestHeartRate = hrSparkData[hrSparkData.length - 1] ?? 0;
  const latestSpO2 = spo2SparkData[spo2SparkData.length - 1] ?? 0;
  const latestTemperature = tempSparkData[tempSparkData.length - 1] ?? 0;

  return (
    <RoleLayout allowedRole="patient">
      <DashboardShell title="My Dashboard">
        <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8 lg:space-y-10">
          <section aria-labelledby="patient-overview-title" className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm backdrop-blur-sm sm:rounded-2xl sm:px-6 sm:py-5 lg:px-7">
            <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-navy to-sky-dark text-lg font-bold font-heading text-on-brand shadow-md">
                  {getInitials(patient.name)}
                </div>
                <div className="max-w-2xl space-y-2">
                  <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-text-secondary">Personal overview</p>
                  <div className="space-y-2">
                    <h1 id="patient-overview-title" className="text-[1.75rem] sm:text-3xl font-heading font-bold tracking-tight text-text-primary lg:text-4xl">
                      Hello, {patient.name.split(' ')[0]}
                    </h1>
                    <p className="max-w-xl text-sm leading-6 text-text-secondary lg:text-base">
                      Track your live vitals, review your daily summary, and keep your care team and devices in view.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-4 lg:min-w-[26rem]">
                <div className="rounded-lg sm:rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 shadow-xs">
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Status</p>
                  <p className={`mt-1 text-sm font-heading font-semibold ${status.text}`}>{status.label}</p>
                </div>
                <div className="rounded-lg sm:rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 shadow-xs">
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Condition</p>
                  <p className="mt-1 text-sm font-heading font-semibold text-text-primary">{patient.condition}</p>
                </div>
                <div className="rounded-lg sm:rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 shadow-xs">
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Room</p>
                  <p className="mt-1 text-sm font-heading font-semibold text-text-primary">{patient.roomNumber}</p>
                </div>
                <div className="rounded-lg sm:rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 shadow-xs">
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted">Devices</p>
                  <p className="mt-1 text-sm font-heading font-semibold text-text-primary">{devices.length} connected tools</p>
                </div>
              </div>
            </div>
          </section>

          <div aria-label="Key health metrics" className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Heart Rate" value={`${latestHeartRate} bpm`} sub="latest live reading" color={latestHeartRate > 100 || latestHeartRate < 60 ? 'text-warning' : 'text-text-primary'} />
            <StatCard label="SpO2" value={`${latestSpO2}%`} sub="current oxygen saturation" color={latestSpO2 < 94 ? 'text-warning' : 'text-normal'} />
            <StatCard label="Temperature" value={`${latestTemperature.toFixed(1)}°C`} sub="latest body temperature" color="text-text-primary" />
            <StatCard label="Today Status" value={status.label} sub="based on current monitoring" color={status.text} />
          </div>

          <Card aria-labelledby="patient-vitals-title">
            <div className="mb-4 sm:mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <h2 id="patient-vitals-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">Current Vitals</h2>
                <p className="text-sm leading-6 text-text-secondary">Live monitoring updates from your assigned healthcare devices.</p>
              </div>
              <Badge
                variant={patient.status === 'normal' ? 'success' : patient.status === 'warning' ? 'warning' : 'danger'}
                className="w-fit px-3 py-1.5 text-xs font-semibold shadow-xs"
              >
                <span className={`h-2 w-2 rounded-full animate-pulse ${status.dot}`} />
                {status.label}
              </Badge>
            </div>
            <VitalsGrid vitals={vitals} />
          </Card>

          <div className="grid gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.95fr)]">
            <Card aria-labelledby="patient-trends-title">
              <div className="mb-4 sm:mb-5 space-y-1">
                <h2 id="patient-trends-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">24-Hour Trends</h2>
                <p className="text-sm leading-6 text-text-secondary">See the range of each vital sign across the last day of readings.</p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                {[
                  { label: 'Heart Rate', data: hrSparkData, color: 'var(--color-chart-primary)', unit: 'bpm', decimals: 0 },
                  { label: 'SpO2', data: spo2SparkData, color: 'var(--color-chart-secondary)', unit: '%', decimals: 0 },
                  { label: 'Temperature', data: tempSparkData, color: 'var(--color-chart-tertiary)', unit: '°C', decimals: 1 },
                ].map(({ label, data, color, unit, decimals }) => (
                  <div key={label} className="rounded-xl border border-card-border bg-surface px-4 py-4 shadow-xs">
                    <div className="mb-3 space-y-1">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-secondary">{label}</p>
                      <p className="text-xs text-text-muted">
                        Min <span className="font-semibold text-text-primary">{Math.min(...data).toFixed(decimals)}</span>
                        {' '}/ Max <span className="font-semibold text-text-primary">{Math.max(...data).toFixed(decimals)}</span> {unit}
                      </p>
                    </div>
                    <div className="flex justify-center rounded-lg bg-surface-muted/70 px-2 py-3">
                      <SparkLine data={data} color={color} width={180} height={60} strokeWidth={2} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card aria-labelledby="patient-summary-title">
              <div className="mb-4 sm:mb-5 space-y-1">
                <h2 id="patient-summary-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">Today&apos;s Summary</h2>
                <p className="text-sm leading-6 text-text-secondary">A simplified snapshot of your average readings and activity today.</p>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {[
                  {
                    label: "Avg Heart Rate",
                    value: `${avgHR} bpm`,
                    sub: avgHR > 100 ? 'Above normal' : avgHR < 60 ? 'Below normal' : 'Normal range',
                    accent: avgHR > 100 || avgHR < 60 ? 'text-warning' : 'text-normal',
                    icon: (
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                      </svg>
                    ),
                  },
                  {
                    label: "Avg SpO2",
                    value: `${avgSpO2}%`,
                    sub: avgSpO2 < 94 ? 'Below normal' : 'Normal range',
                    accent: avgSpO2 < 94 ? 'text-warning' : 'text-normal',
                    icon: (
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                        <circle cx="12" cy="12" r="9" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01" />
                      </svg>
                    ),
                  },
                  {
                    label: "Activity Level",
                    value: "Moderate",
                    sub: 'Based on motion sensor',
                    accent: 'text-text-primary',
                    icon: (
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    ),
                  },
                ].map(({ label, value, sub, accent, icon }) => (
                  <div key={label} className="rounded-xl border border-card-border bg-surface px-4 py-4 shadow-xs">
                    <div className="flex items-start gap-3">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted ${accent}`}>
                        {icon}
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-secondary">{label}</p>
                        <p className={`text-xl font-heading font-bold ${accent}`}>{value}</p>
                        <p className="text-xs leading-5 text-text-muted">{sub}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {devices.length > 0 && (
            <Card aria-labelledby="patient-devices-title">
              <div className="mb-4 sm:mb-5 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 id="patient-devices-title" className="text-lg sm:text-xl font-heading font-semibold text-text-primary">My Devices</h2>
                  <p className="text-sm leading-6 text-text-secondary">Connection health and last sync details for each assigned device.</p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full border border-card-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary shadow-xs">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-normal" />
                  {devices.length} assigned
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {devices.map((device) => (
                  <DeviceStatusCard
                    key={device.id}
                    deviceName={device.name}
                    deviceType={device.type}
                    status={device.status === 'connected' ? 'online' : 'offline'}
                    lastSync={device.lastSync ?? new Date().toISOString()}
                    batteryLevel={device.batteryLevel}
                  />
                ))}
              </div>
            </Card>
          )}

          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
            <Card aria-labelledby="care-team-title" padding="md">
              <div className="mb-4 space-y-1">
                <h2 id="care-team-title" className="text-base sm:text-lg font-heading font-semibold text-text-primary">My Care Team</h2>
                <p className="text-sm leading-6 text-text-secondary">Your attending physician and current hospital context.</p>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-card-border bg-surface px-4 py-4 shadow-xs">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy to-sky-dark text-sm font-bold text-on-brand">
                  {getInitials(patient.assignedDoctorName ?? 'DR')}
                </div>
                <div>
                  <p className="font-semibold text-text-primary">{patient.assignedDoctorName}</p>
                  <p className="text-sm text-text-muted">Attending Physician</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-xl border border-card-border bg-surface px-4 py-3 shadow-xs">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-secondary">Admitted</p>
                  <p className="mt-1 font-medium text-text-primary">{patient.admissionDate}</p>
                </div>
                {patient.roomNumber && (
                  <div className="rounded-xl border border-card-border bg-surface px-4 py-3 shadow-xs">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-secondary">Room</p>
                    <p className="mt-1 font-medium text-text-primary">{patient.roomNumber}</p>
                  </div>
                )}
              </div>
            </Card>

            <Card aria-labelledby="quick-links-title" padding="md">
              <div className="mb-4 space-y-1">
                <h2 id="quick-links-title" className="text-base sm:text-lg font-heading font-semibold text-text-primary">Quick Links</h2>
                <p className="text-sm leading-6 text-text-secondary">Fast access to the areas patients use most often.</p>
              </div>
              <div className="space-y-3">
                <Link href="/patient/my-health" className="flex items-center justify-between gap-3 rounded-xl border border-card-border bg-surface px-4 py-3 text-sm font-medium text-text-primary transition-colors hover:bg-surface-alt">
                  <span className="inline-flex items-center gap-2">
                    <svg className="h-4 w-4 text-sky-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    View Health History
                  </span>
                  <span className="text-text-muted" aria-hidden="true">→</span>
                </Link>
                <Link href="/patient/settings" className="flex items-center justify-between gap-3 rounded-xl border border-card-border bg-surface px-4 py-3 text-sm font-medium text-text-primary transition-colors hover:bg-surface-alt">
                  <span className="inline-flex items-center gap-2">
                    <svg className="h-4 w-4 text-sky-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Account Settings
                  </span>
                  <span className="text-text-muted" aria-hidden="true">→</span>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
