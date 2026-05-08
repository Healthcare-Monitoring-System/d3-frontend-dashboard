"use client";

import { useState, useEffect, useMemo } from "react";

// Stable empty array so Zustand selectors never return a new reference
const EMPTY_VITALS: never[] = [];
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { VitalsGrid } from "@/components/medical/VitalsGrid";
import type { VitalData } from "@/components/medical/VitalsGrid";
import { VitalSparkCard } from "@/components/charts/VitalSparkCard";
import { DeviceStatusCard } from "@/components/medical/DeviceStatusCard";
import { Skeleton } from "@/components/notifications/Skeleton";
import { useAuthStore } from "@/lib/stores/authStore";
import { getInitials } from "@/lib/utils/getInitials";
import { toVitalData } from "@/lib/utils/vitals";
import { usePatientStore } from "@/lib/stores/patientStore";
import { useDeviceStore } from "@/lib/stores/deviceStore";
import { useVitalStore } from "@/lib/stores/vitalStore";
import { apiClient } from "@/lib/api/client";
import type { VitalUpdate } from "@/lib/stores/vitalStore";
import Image from "next/image";

const STATUS_CONFIG = {
  normal: {
    label: "All Clear",
    bg: "bg-normal-bg",
    text: "text-normal",
    dot: "bg-normal",
  },
  warning: {
    label: "Needs Monitoring",
    bg: "bg-warning-bg",
    text: "text-warning",
    dot: "bg-warning",
  },
  critical: {
    label: "Contact Doctor",
    bg: "bg-critical-bg",
    text: "text-critical",
    dot: "bg-critical",
  },
} as const;

export default function PatientDashboardPage() {
  const { user } = useAuthStore();
  const { patients, getById: getPatient, fetchPatients, isLoading: patientsLoading, error: patientsError } = usePatientStore();
  const { devices: allDevices, fetchDevices } = useDeviceStore();
  const [hasRequestedPatients, setHasRequestedPatients] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetchPatients().finally(() => {
      if (!cancelled) setHasRequestedPatients(true);
    });
    fetchDevices().catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [fetchPatients, fetchDevices]);

  const patient = useMemo(
    () =>
      (user?.domainId ? getPatient(user.domainId) : undefined) ??
      (user?.id ? getPatient(user.id) : undefined) ??
      (user?.email ? patients.find((p) => p.email.toLowerCase() === user.email.toLowerCase()) : undefined) ??
      patients[0],
    [user, getPatient, patients]
  );

  const devices = useMemo(
    () => allDevices.filter((d) => d.assignedPatient === patient?.id),
    [allDevices, patient?.id],
  );

  // Seed historical vitals from API on first load
  const [seedVitals, setSeedVitals] = useState<VitalUpdate[]>([]);
  useEffect(() => {
    if (!patient?.id) return;
    apiClient
      .getVitals(patient.id, 50)
      .then(setSeedVitals)
      .catch(() => {});
  }, [patient?.id]);

  // Live vitals from Supabase Realtime / Socket.IO (populated by SocketProvider)
  const liveVital = useVitalStore((s) => s.vitals[patient?.id ?? ""]);
  const vitalHistory =
    useVitalStore((s) => s.history[patient?.id ?? ""]) ?? EMPTY_VITALS;

  // Prefer live history from store; fall back to seeded API data
  const SPARK_MAX = 50;
  const sparkSource = vitalHistory.length > 0 ? vitalHistory : seedVitals;
  const hrSparkData = sparkSource.slice(-SPARK_MAX).map((d) => d.pulse_rate);
  const spo2SparkData = sparkSource.slice(-SPARK_MAX).map((d) => d.spo2);
  const tempSparkData = sparkSource.slice(-SPARK_MAX).map((d) => d.temperature);

  // Current vitals for VitalsGrid
  const vitals: VitalData | null = useMemo((): VitalData | null => {
    const raw =
      liveVital ??
      (seedVitals.length > 0 ? seedVitals[seedVitals.length - 1] : null);
    return raw ? toVitalData(raw) : null;
  }, [liveVital, seedVitals]);

  // Averages from available history
  const avgHR =
    sparkSource.length > 0
      ? Math.round(
          sparkSource.reduce((s, d) => s + d.pulse_rate, 0) /
            sparkSource.length,
        )
      : 0;
  const avgSpO2 =
    sparkSource.length > 0
      ? Math.round(
          sparkSource.reduce((s, d) => s + d.spo2, 0) / sparkSource.length,
        )
      : 0;

  // ── Loading / empty guards ──────────────────────────────────────────────

  if ((!hasRequestedPatients || patientsLoading) && patients.length === 0 && !patientsError) {
    return (
      <RoleLayout allowedRole="patient">
        <DashboardShell title="My Dashboard" fallbackRole="patient">
          <div className="space-y-4">
            <div className="rounded-2xl border border-card-border bg-card-bg p-6 text-text-secondary">
              Loading patient dashboard...
            </div>
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
        </DashboardShell>
      </RoleLayout>
    );
  }

  if (!patient) {
    return (
      <RoleLayout allowedRole="patient">
        <DashboardShell title="My Dashboard" fallbackRole="patient">
          <div className="text-center py-20 text-text-muted">
            {patientsError
              ? `Could not load patient records: ${patientsError}`
              : 'Patient record not found. Please contact support.'}
          </div>
        </DashboardShell>
      </RoleLayout>
    );
  }

  const status = STATUS_CONFIG[patient.status];
  return (
    <RoleLayout allowedRole="patient">
      <DashboardShell title="My Dashboard" fallbackRole="patient">
        <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8 lg:space-y-10">
          <section
            aria-labelledby="patient-overview-title"
            className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm backdrop-blur-sm sm:rounded-2xl sm:px-6 sm:py-5 lg:px-7"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-text-secondary">
                  Personal overview
                </p>
                <h1
                  id="patient-overview-title"
                  className="text-[1.75rem] sm:text-3xl font-heading font-bold tracking-tight text-text-primary lg:text-4xl"
                >
                  Hello, {patient.name.split(" ")[0]}
                </h1>
                <p className="max-w-xl text-sm leading-6 text-text-secondary lg:text-base">
                  Track your live vitals, review your daily summary, and keep
                  your care team and devices in view.
                </p>
              </div>
              <div className="flex h-30 w-30 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-navy to-sky-dark text-xl font-bold font-heading text-on-brand shadow-md overflow-hidden">
                {user?.avatar ? (
                  <Image
                    src={user.avatar}
                    alt={patient.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getInitials(patient.name)
                )}
              </div>
            </div>
          </section>

          <Card aria-labelledby="patient-vitals-title">
            <div className="mb-4 sm:mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <h2
                  id="patient-vitals-title"
                  className="text-lg sm:text-xl font-heading font-semibold text-text-primary"
                >
                  Current Vitals
                </h2>
                <p className="text-sm leading-6 text-text-secondary">
                  Live monitoring updates from your assigned healthcare devices.
                </p>
              </div>
              <Badge
                variant={
                  patient.status === "normal"
                    ? "success"
                    : patient.status === "warning"
                      ? "warning"
                      : "danger"
                }
                className="w-fit px-3 py-1.5 text-xs font-semibold shadow-xs"
              >
                <span
                  className={`h-2 w-2 rounded-full animate-pulse ${status.dot}`}
                />
                {status.label}
              </Badge>
            </div>
            <VitalsGrid
              vitals={
                vitals ?? {
                  pulse_rate: 0,
                  spo2: 0,
                  temperature: 0,
                  motion_data: "{}",
                  timestamp: new Date().toISOString(),
                }
              }
            />
          </Card>

          <Card aria-labelledby="patient-trends-title">
            <div className="mb-4 sm:mb-5 space-y-1">
              <h2
                id="patient-trends-title"
                className="text-lg sm:text-xl font-heading font-semibold text-text-primary"
              >
                24-Hour Trends
              </h2>
              <p className="text-sm leading-6 text-text-secondary">
                See the range of each vital sign across the last day of
                readings.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              {[
                {
                  label: "Heart Rate",
                  data: hrSparkData,
                  color: "var(--color-chart-primary)",
                  unit: "bpm",
                  decimals: 0,
                },
                {
                  label: "SpO2",
                  data: spo2SparkData,
                  color: "var(--color-chart-secondary)",
                  unit: "%",
                  decimals: 0,
                },
                {
                  label: "Temperature",
                  data: tempSparkData,
                  color: "var(--color-chart-tertiary)",
                  unit: "°C",
                  decimals: 1,
                },
              ].map(({ label, data, color, unit, decimals }) => (
                <VitalSparkCard
                  key={label}
                  label={label}
                  data={data}
                  color={color}
                  unit={unit}
                  decimals={decimals}
                />
              ))}
            </div>
          </Card>

          <div className="grid gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <Card aria-labelledby="patient-summary-title">
              <div className="mb-4 sm:mb-5 space-y-1">
                <h2
                  id="patient-summary-title"
                  className="text-lg sm:text-xl font-heading font-semibold text-text-primary"
                >
                  Today&apos;s Summary
                </h2>
                <p className="text-sm leading-6 text-text-secondary">
                  A simplified snapshot of your average readings and activity
                  today.
                </p>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {[
                  {
                    label: "Avg Heart Rate",
                    value: `${avgHR} bpm`,
                    sub:
                      avgHR > 100
                        ? "Above normal"
                        : avgHR < 60
                          ? "Below normal"
                          : "Normal range",
                    accent:
                      avgHR > 100 || avgHR < 60
                        ? "text-warning"
                        : "text-normal",
                    icon: (
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                      </svg>
                    ),
                  },
                  {
                    label: "Avg SpO2",
                    value: `${avgSpO2}%`,
                    sub: avgSpO2 < 94 ? "Below normal" : "Normal range",
                    accent: avgSpO2 < 94 ? "text-warning" : "text-normal",
                    icon: (
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="12" r="9" />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 8v4m0 4h.01"
                        />
                      </svg>
                    ),
                  },
                  {
                    label: "Activity Level",
                    value: "Moderate",
                    sub: "Based on motion sensor",
                    accent: "text-text-primary",
                    icon: (
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                    ),
                  },
                ].map(({ label, value, sub, accent, icon }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-card-border bg-surface px-4 py-4 shadow-xs"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted ${accent}`}
                      >
                        {icon}
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-secondary">
                          {label}
                        </p>
                        <p
                          className={`text-xl font-heading font-bold ${accent}`}
                        >
                          {value}
                        </p>
                        <p className="text-xs leading-5 text-text-muted">
                          {sub}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {devices.length > 0 && (
              <Card aria-labelledby="patient-devices-title">
                <div className="mb-4 sm:mb-5 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h2
                      id="patient-devices-title"
                      className="text-lg sm:text-xl font-heading font-semibold text-text-primary"
                    >
                      My Devices
                    </h2>
                    <p className="text-sm leading-6 text-text-secondary">
                      Connection health and last sync details for each assigned
                      device.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-card-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary shadow-xs">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-normal"
                    />
                    {devices.length} assigned
                  </span>
                </div>
                <div className="flex flex-col gap-3">
                  {devices.map((device) => (
                    <DeviceStatusCard
                      key={device.id}
                      deviceName={device.name}
                      deviceType={device.type}
                      status={
                        device.status === "connected" ? "online" : "offline"
                      }
                      lastSync={device.lastSync ?? new Date().toISOString()}
                      batteryLevel={device.batteryLevel}
                    />
                  ))}
                </div>
              </Card>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
            <Card aria-labelledby="care-team-title" padding="md">
              <div className="mb-4 space-y-1">
                <h2
                  id="care-team-title"
                  className="text-base sm:text-lg font-heading font-semibold text-text-primary"
                >
                  My Care Team
                </h2>
                <p className="text-sm leading-6 text-text-secondary">
                  Your attending physician and current hospital context.
                </p>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-card-border bg-surface px-4 py-4 shadow-xs">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy to-sky-dark text-sm font-bold text-on-brand">
                  {getInitials(patient.assignedDoctorName ?? "DR")}
                </div>
                <div>
                  <p className="font-semibold text-text-primary">
                    {patient.assignedDoctorName}
                  </p>
                  <p className="text-sm text-text-muted">Attending Physician</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                {patient.contactNumber && (
                  <div className="rounded-xl border border-card-border bg-surface px-4 py-3 shadow-xs">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-secondary">
                      Contact
                    </p>
                    <p className="mt-1 font-medium text-text-primary">
                      {patient.contactNumber}
                    </p>
                  </div>
                )}
              </div>
            </Card>

            <Card aria-labelledby="quick-links-title" padding="md">
              <div className="mb-4 space-y-1">
                <h2
                  id="quick-links-title"
                  className="text-base sm:text-lg font-heading font-semibold text-text-primary"
                >
                  Quick Links
                </h2>
                <p className="text-sm leading-6 text-text-secondary">
                  Fast access to the areas patients use most often.
                </p>
              </div>
              <div className="space-y-3">
                <Link
                  href="/patient/my-health"
                  className="flex items-center justify-between gap-3 rounded-xl border border-card-border bg-surface px-4 py-3 text-sm font-medium text-text-primary transition-colors hover:bg-surface-alt"
                >
                  <span className="inline-flex items-center gap-2">
                    <svg
                      className="h-4 w-4 text-sky-dark"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                      />
                    </svg>
                    View Health History
                  </span>
                  <span className="text-text-muted" aria-hidden="true">
                    →
                  </span>
                </Link>
                <Link
                  href="/patient/settings"
                  className="flex items-center justify-between gap-3 rounded-xl border border-card-border bg-surface px-4 py-3 text-sm font-medium text-text-primary transition-colors hover:bg-surface-alt"
                >
                  <span className="inline-flex items-center gap-2">
                    <svg
                      className="h-4 w-4 text-sky-dark"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    Account Settings
                  </span>
                  <span className="text-text-muted" aria-hidden="true">
                    →
                  </span>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
