"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Table, type Column } from "@/components/ui/Table";
import { useToast } from "@/components/notifications/ToastProvider";
import { useAlertStore, type LiveAlert } from "@/lib/stores/alertStore";
import { apiClient } from "@/lib/api/client";

type SeverityFilter = "all" | "critical" | "warning" | "normal";
type AckFilter = "all" | "acknowledged" | "not_acknowledged";

export default function HospitalAdminAlertsPage() {
  const toast = useToast();
  const { alerts, setAlerts, acknowledge } = useAlertStore();

  useEffect(() => {
    apiClient.getAlerts().then(setAlerts).catch(() => {});
  }, [setAlerts]);

  const [severity, setSeverity] = useState<SeverityFilter>("all");
  const [ackFilter, setAckFilter] = useState<AckFilter>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const severityMatch = alert.severity === "info" ? "normal" : alert.severity;
      const matchSeverity = severity === "all" || severityMatch === severity;

      let matchAck = true;
      if (ackFilter === "acknowledged") matchAck = alert.acknowledged;
      if (ackFilter === "not_acknowledged") matchAck = !alert.acknowledged;

      const ts = new Date(alert.timestamp).getTime();
      const start = fromDate ? new Date(fromDate).getTime() : Number.NEGATIVE_INFINITY;
      const end = toDate ? new Date(toDate).getTime() + 86400000 : Number.POSITIVE_INFINITY;
      const matchDate = ts >= start && ts <= end;

      return matchSeverity && matchAck && matchDate;
    });
  }, [ackFilter, alerts, fromDate, severity, toDate]);

  const handleAcknowledge = useCallback(async (id: string) => {
    try {
      await apiClient.acknowledgeAlert(id);
      acknowledge(id);
      toast.success("Alert acknowledged", "The alert has been marked as acknowledged.");
    } catch {
      toast.error("Failed", "Could not acknowledge the alert. Please try again.");
    }
  }, [acknowledge, toast]);

  const displaySeverity = (alert: LiveAlert) =>
    alert.severity === "info" ? "normal" : alert.severity;

  const columns = useMemo<Column<LiveAlert>[]>(
    () => [
      { key: "id", header: "Alert ID", sortable: true },
      { key: "patientName", header: "Patient", sortable: true },
      {
        key: "severity",
        header: "Severity",
        sortable: true,
        render: (alert) => (
          <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
            displaySeverity(alert) === "critical"
              ? "bg-critical/15 text-critical"
              : displaySeverity(alert) === "warning"
                ? "bg-warning-bg text-warning"
                : "bg-normal-bg text-normal"
          }`}>
            {displaySeverity(alert)}
          </span>
        ),
      },
      {
        key: "message",
        header: "Reason",
        className: "hidden lg:table-cell",
      },
      {
        key: "timestamp",
        header: "Time",
        render: (alert) => (
          <span className="text-text-muted">{new Date(alert.timestamp).toLocaleString()}</span>
        ),
      },
      {
        key: "acknowledged",
        header: "Acknowledged",
        render: (alert) => (
          <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${alert.acknowledged ? "bg-sky-pale text-text-secondary" : "bg-warning-bg text-warning"}`}>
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
            {!alert.acknowledged && (
              <button
                className="text-xs font-medium text-text-secondary transition-colors hover:text-text-primary"
                onClick={() => handleAcknowledge(alert.id)}
              >
                Acknowledge
              </button>
            )}
          </div>
        ),
      },
    ],
    [handleAcknowledge],
  );

  return (
    <RoleLayout allowedRole="h_admin">
      <DashboardShell title="Alerts">
        <div className="space-y-5 max-w-7xl mx-auto">
          <section className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm sm:rounded-2xl sm:px-6 sm:py-5">
            <h1 className="text-2xl font-heading font-bold tracking-tight text-text-primary">Alerts</h1>
            <p className="mt-1 text-sm text-text-secondary">Monitor alerts for patients in your assigned hospital.</p>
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
                  <label htmlFor="alert-date-from" className="ui-label">From Date</label>
                  <input id="alert-date-from" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="ui-input-base w-full px-4 text-sm" />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="alert-date-to" className="ui-label">To Date</label>
                  <input id="alert-date-to" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="ui-input-base w-full px-4 text-sm" />
                </div>
              </div>
            </div>
          </Card>
          <Card>
            <Table
              data={filteredAlerts}
              columns={columns}
              caption="Hospital alerts table."
              emptyStateTitle="No alerts found"
              emptyStateDescription="Adjust severity, acknowledgement, or date range filters."
            />
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
