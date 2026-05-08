"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Table, type Column } from "@/components/ui/Table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { usePatientStore } from "@/lib/stores/patientStore";

type PatientFilter = "all" | "assigned" | "unassigned" | "critical" | "warning" | "normal";

export default function HospitalAdminPatientsPage() {
  const { patients, fetchPatients } = usePatientStore();

  useEffect(() => { fetchPatients(); }, [fetchPatients]);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<PatientFilter>("all");

  const filteredPatients = useMemo(() => {
    return patients.filter((patient) => {
      const matchSearch =
        patient.name.toLowerCase().includes(query.toLowerCase()) ||
        patient.id.toLowerCase().includes(query.toLowerCase()) ||
        (patient.assignedDoctorName ?? "").toLowerCase().includes(query.toLowerCase());

      let matchFilter = true;
      if (filter === "assigned") matchFilter = Boolean(patient.assignedDoctor);
      if (filter === "unassigned") matchFilter = !patient.assignedDoctor;
      if (filter === "critical" || filter === "warning" || filter === "normal") {
        matchFilter = patient.status === filter;
      }

      return matchSearch && matchFilter;
    });
  }, [patients, filter, query]);

  const columns = useMemo<Column<(typeof filteredPatients)[number]>[]>(
    () => [
      {
        key: "name",
        header: "Patient",
        sortable: true,
        render: (patient) => (
          <div className="space-y-1">
            <p className="font-semibold text-text-primary">{patient.name}</p>
            <p className="text-xs text-text-muted">{patient.id}</p>
          </div>
        ),
      },
      {
        key: "assignedDoctorName",
        header: "Assigned Doctor",
        className: "hidden sm:table-cell",
        render: (patient) => (
          <span className="text-text-secondary">{patient.assignedDoctorName ?? "Unassigned"}</span>
        ),
      },
      {
        key: "activeDeviceId",
        header: "Device ID",
        className: "hidden md:table-cell",
        render: (patient) => (
          <span className="font-mono text-xs text-text-secondary">{patient.activeDeviceId ?? "—"}</span>
        ),
      },
      {
        key: "status",
        header: "Status",
        sortable: true,
        render: (patient) => <StatusBadge status={patient.status} />,
      },
      {
        key: "lastUpdated",
        header: "Last Updated",
        className: "hidden lg:table-cell",
        render: (patient) => (
          <span className="text-text-muted">
            {patient.lastUpdated ? new Date(patient.lastUpdated).toLocaleString() : "—"}
          </span>
        ),
      },
      {
        key: "actions",
        header: "Action",
        className: "text-right",
        render: () => (
          <div className="flex justify-end gap-2">
            <button className="text-xs font-medium text-sky-dark transition-colors hover:text-navy">View</button>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <RoleLayout allowedRole="h_admin">
      <DashboardShell title="Patients">
        <div className="space-y-5 max-w-7xl mx-auto">
          <section className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm sm:rounded-2xl sm:px-6 sm:py-5">
            <h1 className="text-2xl font-heading font-bold tracking-tight text-text-primary">Patients</h1>
            <p className="mt-1 text-sm text-text-secondary">Monitor patients registered under your hospital.</p>
          </section>
          <div className="flex flex-col gap-3">
            <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by patient name, ID, or doctor..." className="sm:w-80" fullWidth />
            <SegmentedControl<PatientFilter>
              ariaLabel="Patient filters"
              size="sm"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All" },
                { value: "assigned", label: "Assigned" },
                { value: "unassigned", label: "Unassigned" },
                { value: "critical", label: "Critical" },
                { value: "warning", label: "Warning" },
                { value: "normal", label: "Normal" },
              ]}
            />
          </div>
          <Card>
            <Table data={filteredPatients} columns={columns} caption="Hospital patient list." emptyStateTitle="No patients found" emptyStateDescription="Try updating filters to view patients." />
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
