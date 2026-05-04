"use client";

import { useMemo, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Table, type Column } from "@/components/ui/Table";
import { useAuthStore } from "@/lib/stores/authStore";
import { getHospitalAdminData } from "@/lib/mock/hospitalAdminData";

type DeviceFilter = "all" | "online" | "offline" | "critical";

export default function HospitalAdminDevicesPage() {
  const { user } = useAuthStore();
  const hospitalId = user?.hospitalId ?? "1";
  const data = useMemo(() => getHospitalAdminData(hospitalId), [hospitalId]);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<DeviceFilter>("all");

  const criticalPatientSet = useMemo(() => {
    return new Set(
      data.patients
        .filter((patient) => patient.status === "critical")
        .map((patient) => patient.name),
    );
  }, [data.patients]);

  const filteredDevices = useMemo(() => {
    return data.devices.filter((device) => {
      const matchSearch =
        device.id.toLowerCase().includes(query.toLowerCase()) ||
        device.patientName.toLowerCase().includes(query.toLowerCase()) ||
        device.doctorName.toLowerCase().includes(query.toLowerCase());

      let matchFilter = true;
      if (filter === "online" || filter === "offline") {
        matchFilter = device.status === filter;
      }
      if (filter === "critical") {
        matchFilter = criticalPatientSet.has(device.patientName);
      }

      return matchSearch && matchFilter;
    });
  }, [criticalPatientSet, data.devices, filter, query]);

  const columns = useMemo<Column<(typeof filteredDevices)[number]>[]>(
    () => [
      {
        key: "id",
        header: "Device ID",
        sortable: true,
        render: (device) => (
          <span className="font-mono text-xs font-semibold text-text-primary">
            {device.id}
          </span>
        ),
      },
      {
        key: "patientName",
        header: "Patient",
        sortable: true,
      },
      {
        key: "doctorName",
        header: "Assigned Doctor",
        className: "hidden sm:table-cell",
      },
      {
        key: "status",
        header: "Status",
        sortable: true,
        render: (device) => (
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${device.status === "online" ? "bg-normal-bg text-normal" : "bg-surface-muted text-text-muted"}`}
          >
            {device.status}
          </span>
        ),
      },
      {
        key: "batteryPercentage",
        header: "Battery",
        className: "hidden md:table-cell",
        render: (device) => (
          <span
            className={`font-semibold ${(device.batteryPercentage ?? 0) > 50 ? "text-normal" : (device.batteryPercentage ?? 0) > 20 ? "text-warning" : "text-critical"}`}
          >
            {device.batteryPercentage ?? 0}%
          </span>
        ),
      },
      {
        key: "lastSeen",
        header: "Last Seen",
        className: "hidden lg:table-cell",
      },
      {
        key: "latestReadingSummary",
        header: "Latest Reading",
        className: "hidden xl:table-cell",
      },
      {
        key: "actions",
        header: "Action",
        className: "text-right",
        render: () => (
          <button className="text-xs font-medium text-sky-dark transition-colors hover:text-navy">
            View
          </button>
        ),
      },
    ],
    [],
  );

  return (
    <RoleLayout allowedRole="hospital_admin">
      <DashboardShell title="Devices">
        <div className="space-y-5 max-w-7xl mx-auto">
          <section className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm sm:rounded-2xl sm:px-6 sm:py-5">
            <h1 className="text-2xl font-heading font-bold tracking-tight text-text-primary">
              Devices
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              View devices assigned to patients in your hospital.
            </p>
          </section>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by device ID, patient, or doctor..."
              className="sm:w-80"
              fullWidth
            />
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
            <Table
              data={filteredDevices}
              columns={columns}
              caption="Hospital devices list showing patient linkage, status, battery, and latest readings."
              emptyStateTitle="No devices found"
              emptyStateDescription="Try another filter or search keyword."
            />
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
