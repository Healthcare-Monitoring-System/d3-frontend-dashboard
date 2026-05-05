"use client";

import { useMemo, useState, useCallback } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Table, type Column } from "@/components/ui/Table";
import { useToast } from "@/components/notifications/ToastProvider";
import { useAuthStore } from "@/lib/stores/authStore";
import {
  getHospitalAdminData,
  type HospitalAssignment,
  type HospitalPatient,
} from "@/lib/mock/hospitalAdminData";

export default function HospitalAdminAssignmentsPage() {
  const toast = useToast();
  const { user } = useAuthStore();
  const hospitalId = user?.hospitalId ?? "1";
  const base = useMemo(() => getHospitalAdminData(hospitalId), [hospitalId]);

  const [patientRows, setPatientRows] = useState<HospitalPatient[]>(
    base.patients,
  );
  const [assignmentRows, setAssignmentRows] = useState<HospitalAssignment[]>(
    base.assignments,
  );
  const [doctorId, setDoctorId] = useState("");
  const [patientId, setPatientId] = useState("");

  const unassignedPatients = useMemo(
    () => patientRows.filter((patient) => !patient.doctorId),
    [patientRows],
  );

  const handleAssign = () => {
    const doctor = base.doctors.find((item) => item.id === doctorId);
    const patient = patientRows.find((item) => item.id === patientId);

    if (!doctor || !patient) {
      toast.error(
        "Missing details",
        "Select both doctor and patient before assigning.",
      );
      return;
    }

    if (doctor.hospitalId !== hospitalId || patient.hospitalId !== hospitalId) {
      toast.error(
        "Invalid assignment",
        "Doctor and patient must belong to the same hospital.",
      );
      return;
    }

    const updatedPatients = patientRows.map((item) =>
      item.id === patient.id
        ? {
            ...item,
            doctorId: doctor.id,
            doctorName: doctor.name,
          }
        : item,
    );

    const existing = assignmentRows.find(
      (item) => item.patientId === patient.id,
    );
    const nextAssignments = existing
      ? assignmentRows.map((item) =>
          item.patientId === patient.id
            ? {
                ...item,
                doctorId: doctor.id,
                doctorName: doctor.name,
                assignedDate: new Date().toISOString().slice(0, 10),
              }
            : item,
        )
      : [
          {
            id: `a-${Date.now()}`,
            patientId: patient.id,
            patientName: patient.name,
            doctorId: doctor.id,
            doctorName: doctor.name,
            hospitalName: base.hospitalName,
            assignedDate: new Date().toISOString().slice(0, 10),
            status: "active",
            hospitalId,
          },
          ...assignmentRows,
        ];

    setPatientRows(updatedPatients);
    setAssignmentRows(nextAssignments as HospitalAssignment[]);
    setDoctorId("");
    setPatientId("");
    toast.success(
      "Assigned successfully",
      `${patient.name} assigned to ${doctor.name}.`,
    );
  };

  const handleRemoveAssignment = useCallback((patientRowId: string) => {
    const patient = patientRows.find((item) => item.id === patientRowId);
    if (!patient) return;

    setPatientRows((prev) =>
      prev.map((item) =>
        item.id === patientRowId
          ? {
              ...item,
              doctorId: undefined,
              doctorName: undefined,
            }
          : item,
      ),
    );

    setAssignmentRows((prev) =>
      prev.filter((item) => item.patientId !== patientRowId),
    );
    toast.success("Assignment removed", `${patient.name} is now unassigned.`);
  }, [patientRows, toast]);

  const assignmentColumns = useMemo<Column<(typeof assignmentRows)[number]>[]>(
    () => [
      {
        key: "patientName",
        header: "Patient Name",
        sortable: true,
      },
      {
        key: "doctorName",
        header: "Doctor Name",
        sortable: true,
      },
      {
        key: "hospitalName",
        header: "Hospital",
        className: "hidden sm:table-cell",
      },
      {
        key: "assignedDate",
        header: "Assigned Date",
        sortable: true,
        className: "hidden md:table-cell",
      },
      {
        key: "status",
        header: "Status",
        render: (assignment) => (
          <span className="inline-flex items-center rounded-full bg-normal-bg px-2.5 py-1 text-xs font-semibold text-normal">
            {assignment.status}
          </span>
        ),
      },
      {
        key: "actions",
        header: "Action",
        className: "text-right",
        render: (assignment) => (
          <div className="flex justify-end gap-3">
            <button
              className="text-xs font-medium text-sky-dark transition-colors hover:text-navy"
              onClick={() => {
                setPatientId(assignment.patientId);
                setDoctorId(assignment.doctorId);
              }}
            >
              Change Doctor
            </button>
            <button
              className="text-xs font-medium text-critical transition-colors hover:text-critical/80"
              onClick={() => handleRemoveAssignment(assignment.patientId)}
            >
              Remove
            </button>
          </div>
        ),
      },
    ],
    [handleRemoveAssignment],
  );

  return (
    <RoleLayout allowedRole="hospital_admin">
      <DashboardShell title="Assignments">
        <div className="space-y-5 max-w-7xl mx-auto">
          <section className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm sm:rounded-2xl sm:px-6 sm:py-5">
            <h1 className="text-2xl font-heading font-bold tracking-tight text-text-primary">
              Patient Assignments
            </h1>
            <p className="mt-1 text-sm text-text-secondary">
              Assign patients to doctors within your hospital only.
            </p>
          </section>

          <Card>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-1.5">
                <label htmlFor="doctor-select" className="ui-label">
                  Select Doctor
                </label>
                <select
                  id="doctor-select"
                  className="ui-input-base w-full px-4 text-sm"
                  value={doctorId}
                  onChange={(event) => setDoctorId(event.target.value)}
                >
                  <option value="">Choose doctor...</option>
                  {base.doctors
                    .filter((doctor) => doctor.hospitalId === hospitalId)
                    .map((doctor) => (
                      <option key={doctor.id} value={doctor.id}>
                        {doctor.name} ({doctor.specialization})
                      </option>
                    ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="patient-select" className="ui-label">
                  Select Patient
                </label>
                <select
                  id="patient-select"
                  className="ui-input-base w-full px-4 text-sm"
                  value={patientId}
                  onChange={(event) => setPatientId(event.target.value)}
                >
                  <option value="">Choose patient...</option>
                  {patientRows
                    .filter((patient) => patient.hospitalId === hospitalId)
                    .map((patient) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.name} ({patient.doctorName ?? "Unassigned"})
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex items-end">
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={handleAssign}
                >
                  Assign Patient
                </Button>
              </div>
            </div>

            {unassignedPatients.length > 0 && (
              <div className="mt-4 rounded-xl border border-warning/20 bg-warning-bg p-3">
                <p className="text-sm font-medium text-warning">
                  Unassigned Patients:{" "}
                  {unassignedPatients.map((patient) => patient.name).join(", ")}
                </p>
              </div>
            )}
          </Card>

          <Card>
            <Table
              data={assignmentRows}
              columns={assignmentColumns}
              caption="Assignment table with patient to doctor mapping for this hospital."
              emptyStateTitle="No assignments yet"
              emptyStateDescription="Assign a patient to a doctor using the form above."
            />
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
