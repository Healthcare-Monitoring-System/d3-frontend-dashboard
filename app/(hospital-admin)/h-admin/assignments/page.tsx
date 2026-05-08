"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Table, type Column } from "@/components/ui/Table";
import { useToast } from "@/components/notifications/ToastProvider";
import { usePatientStore } from "@/lib/stores/patientStore";
import { useDoctorStore } from "@/lib/stores/doctorStore";
import { addCareTeamMember } from "@/lib/api/backend/careTeamApi";

type AssignFilter = "all" | "assigned" | "unassigned";

interface AssignmentRow {
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  assignedDate: string;
  status: string;
}

export default function HospitalAdminAssignmentsPage() {
  const toast = useToast();
  const { patients, fetchPatients } = usePatientStore();
  const { doctors, fetchDoctors } = useDoctorStore();

  useEffect(() => {
    fetchPatients();
    fetchDoctors();
  }, [fetchDoctors, fetchPatients]);

  const [filter, setFilter] = useState<AssignFilter>("all");
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [assigning, setAssigning] = useState(false);

  const assignments = useMemo<AssignmentRow[]>(() =>
    patients
      .filter((p) => p.assignedDoctor)
      .map((p) => ({
        patientId: p.id,
        patientName: p.name,
        doctorId: p.assignedDoctor!,
        doctorName: p.assignedDoctorName ?? p.assignedDoctor!,
        assignedDate: p.lastUpdated ?? "—",
        status: "active",
      })),
    [patients],
  );

  const filteredAssignments = useMemo(() => {
    if (filter === "assigned") return assignments;
    if (filter === "unassigned") return [];
    return assignments;
  }, [assignments, filter]);

  const unassignedPatients = useMemo(() =>
    patients.filter((p) => !p.assignedDoctor),
    [patients],
  );

  const handleAssign = useCallback(async () => {
    if (!selectedPatientId || !selectedDoctorId) return;
    setAssigning(true);
    try {
      await addCareTeamMember(selectedPatientId, selectedDoctorId, "primary");
      await fetchPatients();
      setSelectedPatientId("");
      setSelectedDoctorId("");
      toast.success("Assigned", "Doctor successfully assigned to patient.");
    } catch {
      toast.error("Failed", "Could not complete the assignment. Please try again.");
    } finally {
      setAssigning(false);
    }
  }, [fetchPatients, selectedDoctorId, selectedPatientId, toast]);

  const columns = useMemo<Column<AssignmentRow>[]>(
    () => [
      {
        key: "patientName",
        header: "Patient",
        sortable: true,
        render: (row) => (
          <div className="space-y-1">
            <p className="font-semibold text-text-primary">{row.patientName}</p>
            <p className="text-xs text-text-muted">{row.patientId}</p>
          </div>
        ),
      },
      {
        key: "doctorName",
        header: "Assigned Doctor",
        sortable: true,
        render: (row) => <span className="text-text-secondary">{row.doctorName}</span>,
      },
      {
        key: "assignedDate",
        header: "Last Updated",
        className: "hidden md:table-cell",
        render: (row) => (
          <span className="text-text-muted">{row.assignedDate !== "—" ? new Date(row.assignedDate).toLocaleString() : "—"}</span>
        ),
      },
      {
        key: "status",
        header: "Status",
        render: (row) => (
          <span className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold bg-normal-bg text-normal">{row.status}</span>
        ),
      },
    ],
    [],
  );

  return (
    <RoleLayout allowedRole="h_admin">
      <DashboardShell title="Assignments">
        <div className="space-y-5 max-w-7xl mx-auto">
          <section className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm sm:rounded-2xl sm:px-6 sm:py-5">
            <h1 className="text-2xl font-heading font-bold tracking-tight text-text-primary">Assignments</h1>
            <p className="mt-1 text-sm text-text-secondary">Assign doctors to unassigned patients in your hospital.</p>
          </section>
          {unassignedPatients.length > 0 && (
            <Card>
              <h2 className="mb-4 text-lg font-semibold text-text-primary">Assign a Doctor</h2>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1 space-y-1.5">
                  <label htmlFor="select-patient" className="ui-label">Unassigned Patient</label>
                  <select id="select-patient" value={selectedPatientId} onChange={(e) => setSelectedPatientId(e.target.value)} className="ui-input-base w-full px-4 text-sm">
                    <option value="">Select patient...</option>
                    {unassignedPatients.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex-1 space-y-1.5">
                  <label htmlFor="select-doctor" className="ui-label">Doctor</label>
                  <select id="select-doctor" value={selectedDoctorId} onChange={(e) => setSelectedDoctorId(e.target.value)} className="ui-input-base w-full px-4 text-sm">
                    <option value="">Select doctor...</option>
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>{d.name} {d.specialization ? `(${d.specialization})` : ""}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleAssign}
                  disabled={assigning || !selectedPatientId || !selectedDoctorId}
                  className="shrink-0 rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy-dark disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {assigning ? "Assigning..." : "Assign Doctor"}
                </button>
              </div>
            </Card>
          )}
          <div className="flex items-center gap-3">
            <SegmentedControl<AssignFilter>
              ariaLabel="Assignment filter"
              size="sm"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All" },
                { value: "assigned", label: "Assigned" },
                { value: "unassigned", label: "Unassigned" },
              ]}
            />
          </div>
          <Card>
            {filter === "unassigned" ? (
              <div className="py-6 text-center text-sm text-text-muted">
                {unassignedPatients.length === 0 ? "All patients are assigned." : `${unassignedPatients.length} unassigned patient(s) — use the form above to assign a doctor.`}
              </div>
            ) : (
              <Table
                data={filteredAssignments}
                columns={columns}
                caption="Doctor-patient assignments."
                emptyStateTitle="No assignments found"
                emptyStateDescription="No patients are currently assigned to a doctor."
              />
            )}
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
