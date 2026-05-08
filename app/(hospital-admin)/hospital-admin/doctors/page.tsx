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

type DoctorFilter = "all" | "active" | "inactive";

export default function HospitalAdminDoctorsPage() {
  const { user } = useAuthStore();
  const hospitalId = user?.hospitalId ?? "1";
  const data = useMemo(() => getHospitalAdminData(hospitalId), [hospitalId]);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<DoctorFilter>("all");

  const filteredDoctors = useMemo(() => {
    return data.doctors.filter((doctor) => {
      const matchSearch =
        doctor.name.toLowerCase().includes(query.toLowerCase()) ||
        doctor.email.toLowerCase().includes(query.toLowerCase()) ||
        doctor.specialization.toLowerCase().includes(query.toLowerCase());
      const matchFilter = filter === "all" || doctor.status === filter;
      return matchSearch && matchFilter;
    });
  }, [data.doctors, filter, query]);

  const columns = useMemo<Column<(typeof filteredDoctors)[number]>[]>(
    () => [
      {
        key: "name",
        header: "Doctor",
        sortable: true,
        render: (doctor) => (
          <div className="space-y-1">
            <p className="font-semibold text-text-primary">{doctor.name}</p>
            <p className="text-xs text-text-muted sm:hidden">{doctor.email}</p>
          </div>
        ),
      },
      {
        key: "email",
        header: "Email",
        sortable: true,
        className: "hidden sm:table-cell",
        render: (doctor) => (
          <span className="text-text-secondary">{doctor.email}</span>
        ),
      },
      {
        key: "phone",
        header: "Phone",
        className: "hidden md:table-cell",
        render: (doctor) => (
          <span className="text-text-secondary">{doctor.phone}</span>
        ),
      },
      {
        key: "specialization",
        header: "Specialization",
        sortable: true,
        className: "hidden lg:table-cell",
        render: (doctor) => (
          <span className="text-text-secondary">{doctor.specialization}</span>
        ),
      },
      {
        key: "assignedPatientsCount",
        header: "Assigned Patients",
        sortable: true,
        render: (doctor) => (
          <span className="font-medium text-text-primary">
            {doctor.assignedPatientsCount}
          </span>
        ),
      },
      {
        key: "status",
        header: "Status",
        sortable: true,
        render: (doctor) => (
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${doctor.status === "active" ? "bg-normal-bg text-normal" : "bg-surface-muted text-text-muted"}`}
          >
            {doctor.status}
          </span>
        ),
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
      <DashboardShell title="Doctors">
        <div className="space-y-5 max-w-7xl mx-auto">
          <section className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm sm:rounded-2xl sm:px-6 sm:py-5">
            <h1 className="text-2xl font-heading font-bold tracking-tight text-text-primary">
              Doctors
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              View and manage doctors assigned to your hospital only.
            </p>
          </section>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, email, or specialization..."
              className="sm:w-80"
              fullWidth
            />
            <SegmentedControl<DoctorFilter>
              ariaLabel="Doctor status filter"
              size="sm"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All" },
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ]}
            />
          </div>

          <Card>
            <Table
              data={filteredDoctors}
              columns={columns}
              caption="Hospital doctor list showing profile, contact, specialization, workload, and status."
              emptyStateTitle="No doctors found"
              emptyStateDescription="Try adjusting your search or status filter."
            />
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
