"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Table, type Column } from "@/components/ui/Table";
import { useDeviceStore } from "@/lib/stores/deviceStore";
import { usePatientStore } from "@/lib/stores/patientStore";

type DeviceFilter = "all" | "online" | "offline" | "critical";

export default function HospitalAdminDevicesPage() {
  const { devices, fetchDevices } = useDeviceStore();
  const { patients, fetchPatients } = usePatientStore();

  useEffect(() => {
    fetchDevices();
    fetchPatients();
  }, [fetchDevices, fetchPatients]);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<DeviceFilter>("all");

  const patientMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of patients) {
      if (p.activeDeviceId) map[p.activeDeviceId] = p.name;
      for (const deviceId of p.devices) map[deviceId] = p.name;
    }
    return map;
  }, [patients]);

  const criticalPatientDevices = useMemo(() => {
    const ids = new Set<string>();
    for (const p of patients) {
      if (p.status === "critical") {
        if (p.activeDeviceId) ids.add(p.activeDeviceId);
        for (const deviceId of p.devices) ids.add(deviceId);
      }
    }
    return ids;
  }, [patients]);

  const rows = useMemo(() =>
    devices.map((d) => ({
      id: d.id,
      name: d.name,
      patientName: patientMap[d.id] ?? "—",
      status: d.status === "connected" ? "online" : "offline",
      batteryPercentage: d.batteryLevel ?? 0,
      lastSeen: d.lastSync ?? "—",
    })),
    [devices, patientMap],
  );

  const filteredDevices = useMemo(() => {
    return rows.filter((device) => {
      const matchSearch =
        device.id.toLowerCase().includes(query.toLowerCase()) ||
        device.patientName.toLowerCase().includes(query.toLowerCase());
      let matchFilter = true;
      if (filter === "online" || filter === "offline") matchFilter = device.status === filter;
      if (filter === "critical") matchFilter = criticalPatientDevices.has(device.id);
      return matchSearch && matchFilter;
    });
  }, [rows, filter, query, criticalPatientDevices]);

  const columns = useMemo<Column<(typeof filteredDevices)[number]>[]>(
    () => [
      {
        key: "id",
        header: "Device ID",
        sortable: true,
        render: (device) => (
          <span className="font-mono text-xs font-semibold text-text-primary">{device.id}</span>
        ),
      },
      { key: "name", header: "Type", className: "hidden sm:table-cell" },
      { key: "patientName", header: "Patient", sortable: true },
      {
        key: "status",
        header: "Status",
        sortable: true,
        render: (device) => (
          <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${device.status === "online" ? "bg-normal-bg text-normal" : "bg-surface-muted text-text-muted"}`}>
            {device.status}
          </span>
        ),
      },
      {
        key: "batteryPercentage",
        header: "Battery",
        className: "hidden md:table-cell",
        render: (device) => (
          <span className={`font-semibold ${device.batteryPercentage > 50 ? "text-normal" : device.batteryPercentage > 20 ? "text-warning" : "text-critical"}`}>
            {device.batteryPercentage}%
          </span>
        ),
      },
      { key: "lastSeen", header: "Last Sync", className: "hidden lg:table-cell" },
      {
        key: "actions",
        header: "Action",
        className: "text-right",
        render: () => <button className="text-xs font-medium text-sky-dark transition-colors hover:text-navy">View</button>,
      },
    ],
    [],
  );

  return (
    <RoleLayout allowedRole="h_admin">
      <DashboardShell title="Devices">
        <div className="space-y-5 max-w-7xl mx-auto">
          <section className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm sm:rounded-2xl sm:px-6 sm:py-5">
            <h1 className="text-2xl font-heading font-bold tracking-tight text-text-primary">Devices</h1>
            <p className="mt-1 text-sm text-text-secondary">View devices assigned to patients in your hospital.</p>
          </section>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by device ID or patient..." className="sm:w-80" fullWidth />
            <SegmentedControl<DeviceFilter>
              ariaLabel="Device filter"
              size="sm"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All" },
                { value: "online", label: "Online" },
                { value: "offline", label: "Offline" },
                { value: "critical", label: "Critical Patients" },
              ]}
            />
          </div>
          <Card>
            <Table data={filteredDevices} columns={columns} caption="Hospital devices list." emptyStateTitle="No devices found" emptyStateDescription="Try another filter or search keyword." />
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
