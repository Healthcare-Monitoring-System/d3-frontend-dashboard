"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { Card } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useAuthStore } from "@/lib/stores/authStore";
import { usePatientStore } from "@/lib/stores/patientStore";
import { useDoctorStore } from "@/lib/stores/doctorStore";
import { useDeviceStore } from "@/lib/stores/deviceStore";
import { useAlertStore } from "@/lib/stores/alertStore";
import { apiClient } from "@/lib/api/client";

export default function HospitalAdminDashboardPage() {
  const { user } = useAuthStore();
  const { patients, fetchPatients } = usePatientStore();
  const { doctors, fetchDoctors } = useDoctorStore();
  const { devices, fetchDevices } = useDeviceStore();
  const alerts = useAlertStore((s) => s.alerts);

  useEffect(() => {
    fetchPatients();
    fetchDoctors();
    fetchDevices();
    apiClient.getAlerts().then((loaded) => {
      useAlertStore.getState().setAlerts(loaded);
    }).catch(() => {});
  }, [fetchPatients, fetchDoctors, fetchDevices]);

  const weeklyAlertActivity = useMemo(() => {
    const since = new Date();
    since.setDate(since.getDate() - 6);
    since.setHours(0, 0, 0, 0);
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(since);
      d.setDate(d.getDate() + i);
      return {
        label: d.toLocaleDateString("en-US", { weekday: "short" }),
        iso: d.toISOString().slice(0, 10),
      };
    });
    const counts: Record<string, number> = {};
    for (const { iso } of days) counts[iso] = 0;
    for (const alert of alerts) {
      const day = new Date(alert.timestamp).toISOString().slice(0, 10);
      if (day in counts) counts[day]++;
    }
    return days.map(({ label, iso }) => ({ day: label, alerts: counts[iso] }));
  }, [alerts]);

  const patientStatus = useMemo(() => {
    const total = patients.length || 1;
    const critical = patients.filter((p) => p.status === "critical").length;
    const warning = patients.filter((p) => p.status === "warning").length;
    const normal = patients.filter((p) => p.status === "normal").length;
    return [
      { label: "Critical", count: critical, pct: Math.round((critical / total) * 100), color: "bg-critical" },
      { label: "Warning", count: warning, pct: Math.round((warning / total) * 100), color: "bg-warning" },
      { label: "Normal", count: normal, pct: Math.round((normal / total) * 100), color: "bg-normal" },
    ];
  }, [patients]);

  const devicesOnline = devices.filter((d) => d.status === "connected").length;
  const criticalAlerts = alerts.filter((a) => a.severity === "critical" && !a.acknowledged).length;
  const unassignedPatients = patients.filter((p) => !p.assignedDoctor).length;
  const orgName = user?.organizationId ?? "Your Hospital";

  return (
    <RoleLayout allowedRole="h_admin">
      <DashboardShell title="Hospital Admin Dashboard">
        <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 lg:space-y-10">
          <section className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm backdrop-blur-sm sm:rounded-2xl sm:px-6 sm:py-5 lg:px-7">
            <div className="space-y-2 max-w-3xl">
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-text-secondary">
                Hospital operations
              </p>
              <h1 className="text-[1.75rem] sm:text-3xl font-heading font-bold tracking-tight text-text-primary lg:text-4xl">
                Hospital Admin Command Center
              </h1>
              <p className="text-sm leading-6 text-text-secondary lg:text-base">
                Monitor doctors, patients, devices, and alerts for your assigned
                hospital:{" "}
                <span className="font-semibold text-text-primary">
                  {orgName}
                </span>
                .
              </p>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              label="Total Doctors"
              value={doctors.length}
              sub="Active doctors in your hospital"
              color="text-text-primary"
            />
            <StatCard
              label="Total Patients"
              value={patients.length}
              sub="Registered under this hospital"
              color="text-text-primary"
            />
            <StatCard
              label="Devices Online"
              value={`${devicesOnline}/${devices.length}`}
              sub={`${devices.length - devicesOnline} offline or disconnected`}
              color="text-normal"
            />
            <StatCard
              label="Critical Alerts"
              value={criticalAlerts}
              sub="Needs immediate review"
              color="text-critical"
            />
            <StatCard
              label="Unassigned Patients"
              value={unassignedPatients}
              sub="Assign these patients to doctors"
              color="text-warning"
            />
          </div>

          <div className="grid gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)]">
            <Card
              className="overflow-hidden"
              aria-labelledby="ha-activity-title"
            >
              <div className="mb-4 sm:mb-5">
                <h2
                  id="ha-activity-title"
                  className="text-lg sm:text-xl font-heading font-semibold text-text-primary"
                >
                  7-Day Alert Activity
                </h2>
                <p className="text-sm leading-6 text-text-secondary">
                  Alerts triggered each day in your assigned hospital.
                </p>
              </div>
              <div className="rounded-xl sm:rounded-2xl border border-card-border bg-surface px-2 py-3 sm:px-4 sm:py-4">
                <ResponsiveContainer
                  width="100%"
                  height={220}
                  minWidth={0}
                  minHeight={0}
                >
                  <BarChart
                    data={weeklyAlertActivity}
                    barCategoryGap="30%"
                    accessibilityLayer
                  >
                    <XAxis
                      dataKey="day"
                      tick={{ fontSize: 12, fill: "var(--color-chart-axis)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 12, fill: "var(--color-chart-axis)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "var(--color-chart-background)",
                        border: "1px solid var(--color-card-border)",
                        borderRadius: 16,
                        fontSize: 12,
                        boxShadow: "var(--shadow-md)",
                      }}
                    />
                    <Bar dataKey="alerts" name="Alerts" radius={[4, 4, 0, 0]}>
                      {weeklyAlertActivity.map((entry) => (
                        <Cell
                          key={entry.day}
                          fill={
                            entry.alerts >= 5
                              ? "var(--color-critical)"
                              : entry.alerts >= 3
                                ? "var(--color-warning)"
                                : "var(--color-normal)"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card aria-labelledby="ha-patient-status-title">
              <div className="mb-5 space-y-1">
                <h2
                  id="ha-patient-status-title"
                  className="text-lg sm:text-xl font-heading font-semibold text-text-primary"
                >
                  Patient Status Breakdown
                </h2>
                <p className="text-sm leading-6 text-text-secondary">
                  Current status distribution for your hospital patients.
                </p>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {patientStatus.map((status) => (
                  <div
                    key={status.label}
                    className="rounded-lg sm:rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 sm:py-4 shadow-xs"
                  >
                    <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                      <span className="font-semibold text-text-primary">
                        {status.label}
                      </span>
                      <span className="text-text-secondary">
                        {status.count}{" "}
                        <span className="text-text-muted">({status.pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-surface-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full ${status.color}`}
                        style={{ width: `${status.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
            <Card aria-labelledby="ha-recent-alerts-title">
              <div className="mb-4">
                <h2
                  id="ha-recent-alerts-title"
                  className="text-lg font-heading font-semibold text-text-primary"
                >
                  Recent Alerts
                </h2>
                <p className="text-sm text-text-secondary">
                  Latest alerts from your hospital patients.
                </p>
              </div>
              <div className="space-y-3">
                {alerts.slice(0, 4).map((alert) => (
                  <div
                    key={alert.id}
                    className="rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 sm:py-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-text-primary">
                          {alert.patientName}
                        </p>
                        <p className="text-xs text-text-muted">
                          {alert.message}
                        </p>
                      </div>
                      <StatusBadge
                        status={
                          alert.severity === "info" ? "normal" : alert.severity
                        }
                      />
                    </div>
                    <p className="mt-2 text-xs text-text-muted">
                      {new Date(alert.timestamp).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            <Card aria-labelledby="ha-recent-assignments-title">
              <div className="mb-4">
                <h2
                  id="ha-recent-assignments-title"
                  className="text-lg font-heading font-semibold text-text-primary"
                >
                  Recent Assignments
                </h2>
                <p className="text-sm text-text-secondary">
                  Most recent patient to doctor assignments in your hospital.
                </p>
              </div>
              <div className="space-y-3">
                {patients
                  .filter((p) => p.assignedDoctor)
                  .slice(0, 4)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-card-border bg-surface px-3 py-3 sm:px-4 sm:py-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-text-primary">
                            {p.name}
                          </p>
                          <p className="text-xs text-text-muted">
                            Assigned to {p.assignedDoctorName ?? p.assignedDoctor}
                          </p>
                        </div>
                        <span className="inline-flex items-center rounded-full bg-normal-bg px-2.5 py-1 text-xs font-semibold text-normal">
                          active
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-text-muted">
                        {p.lastUpdated ? new Date(p.lastUpdated).toLocaleDateString() : "—"}
                      </p>
                    </div>
                  ))}
              </div>
            </Card>
          </div>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
