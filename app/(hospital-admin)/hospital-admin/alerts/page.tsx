"use client";

import { useMemo, useState, useCallback } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Table, type Column } from "@/components/ui/Table";
import { useToast } from "@/components/notifications/ToastProvider";
import { useAuthStore } from "@/lib/stores/authStore";
import {
  getHospitalAdminData,
  type HospitalAlert,
} from "@/lib/mock/hospitalAdminData";

type SeverityFilter = "all" | "critical" | "warning" | "normal";
type AckFilter = "all" | "acknowledged" | "not_acknowledged";

export default function HospitalAdminAlertsPage() {
  const toast = useToast();
  const { user } = useAuthStore();
  const hospitalId = user?.hospitalId ?? "1";
  const base = useMemo(() => getHospitalAdminData(hospitalId), [hospitalId]);

  const [alerts, setAlerts] = useState<HospitalAlert[]>(base.alerts);
  const [severity, setSeverity] = useState<SeverityFilter>("all");
  const [ackFilter, setAckFilter] = useState<AckFilter>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const matchSeverity = severity === "all" || alert.severity === severity;

      let matchAck = true;
      if (ackFilter === "acknowledged") matchAck = alert.acknowledged;
      if (ackFilter === "not_acknowledged") matchAck = !alert.acknowledged;

      const ts = new Date(alert.time).getTime();
      const start = fromDate
        ? new Date(fromDate).getTime()
        : Number.NEGATIVE_INFINITY;
      const end = toDate
        ? new Date(toDate).getTime() + 86400000
        : Number.POSITIVE_INFINITY;
      const matchDate = ts >= start && ts <= end;

      return matchSeverity && matchAck && matchDate;
    });
  }, [ackFilter, alerts, fromDate, severity, toDate]);

  const acknowledge = useCallback((id: string) => {
    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === id ? { ...alert, acknowledged: true } : alert,
      ),
    );
    toast.success(
      "Alert acknowledged",
      "The alert has been marked as acknowledged.",
    );
  }, [toast]);

  const columns = useMemo<Column<(typeof filteredAlerts)[number]>[]>(
    () => [
      { key: "id", header: "Alert ID", sortable: true },
      { key: "patientName", header: "Patient", sortable: true },
      {
        key: "doctorName",
        header: "Doctor",
        className: "hidden sm:table-cell",
      },
      {
        key: "deviceId",
        header: "Device ID",
        className: "hidden md:table-cell",
      },
      {
        key: "severity",
        header: "Severity",
        sortable: true,
        render: (alert) => (
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
              alert.severity === "critical"
                ? "bg-critical/15 text-critical"
                : alert.severity === "warning"
                  ? "bg-warning-bg text-warning"
                  : "bg-normal-bg text-normal"
            }`}
          >
            {alert.severity}
          </span>
        ),
      },
      {
        key: "reason",
        header: "Reason",
        className: "hidden lg:table-cell",
      },
      {
        key: "time",
        header: "Time",
        render: (alert) => (
          <span className="text-text-muted">
            {new Date(alert.time).toLocaleString()}
          </span>
        ),
      },
      {
        key: "acknowledged",
        header: "Acknowledged",
        render: (alert) => (
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${alert.acknowledged ? "bg-sky-pale text-text-secondary" : "bg-warning-bg text-warning"}`}
          >
            {alert.acknowledged ? "Yes" : "No"}
          </span>
        ),
      },
      {
        key: "actions",
        header: "Action",
        className: "text-right",
        render: (alert) => (
          <div className="flex justify-end gap-2">
            <button className="text-xs font-medium text-sky-dark transition-colors hover:text-navy">
              View
            </button>
            {!alert.acknowledged && (
              <button
                className="text-xs font-medium text-text-secondary transition-colors hover:text-text-primary"
                onClick={() => acknowledge(alert.id)}
              >
                Acknowledge
              </button>
            )}
          </div>
        ),
      },
    ],
    [acknowledge],
  );

  return (
    <RoleLayout allowedRole="hospital_admin">
      <DashboardShell title="Alerts">
        <div className="space-y-5 max-w-7xl mx-auto">
          <section className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm sm:rounded-2xl sm:px-6 sm:py-5">
            <h1 className="text-2xl font-heading font-bold tracking-tight text-text-primary">
              Alerts
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              Monitor alerts for patients in your assigned hospital.
            </p>
          </section>

          <Card>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <SegmentedControl<SeverityFilter>
                  ariaLabel="Alert severity filter"
                  size="sm"
                  value={severity}
                  onChange={setSeverity}
                  options={[
                    { value: "all", label: "All" },
                    { value: "critical", label: "Critical" },
                    { value: "warning", label: "Warning" },
                    { value: "normal", label: "Normal" },
                  ]}
                />
                <SegmentedControl<AckFilter>
                  ariaLabel="Alert acknowledgement filter"
                  size="sm"
                  value={ackFilter}
                  onChange={setAckFilter}
                  options={[
                    { value: "all", label: "All" },
                    { value: "acknowledged", label: "Acknowledged" },
                    { value: "not_acknowledged", label: "Not Acknowledged" },
                  ]}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="alert-date-from" className="ui-label">
                    From Date
                  </label>
                  <input
                    id="alert-date-from"
                    type="date"
                    value={fromDate}
                    onChange={(event) => setFromDate(event.target.value)}
                    className="ui-input-base w-full px-4 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="alert-date-to" className="ui-label">
                    To Date
                  </label>
                  <input
                    id="alert-date-to"
                    type="date"
                    value={toDate}
                    onChange={(event) => setToDate(event.target.value)}
                    className="ui-input-base w-full px-4 text-sm"
                  />
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <Table
              data={filteredAlerts}
              columns={columns}
              caption="Hospital alerts table including severity, reason, timestamps, and acknowledgement status."
              emptyStateTitle="No alerts found"
              emptyStateDescription="Adjust severity, acknowledgement, or date range filters."
            />
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
