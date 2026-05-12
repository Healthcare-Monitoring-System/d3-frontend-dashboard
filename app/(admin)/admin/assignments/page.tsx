'use client';

import { useState, useEffect, useMemo } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/notifications/ToastProvider';
import { usePatientStore } from '@/lib/stores/patientStore';
import { useDoctorStore } from '@/lib/stores/doctorStore';
import { addCareTeamMember, removeCareTeamMember } from '@/lib/api/backend/careTeamApi';
import { apiFetch } from '@/lib/api/backend/http';

interface OrgOption { id: string; name: string; }

export default function AdminAssignmentsPage() {
  const toast = useToast();
  const { patients, fetchPatients } = usePatientStore();
  const { doctors, fetchDoctors } = useDoctorStore();

  const [orgs, setOrgs] = useState<OrgOption[]>([]);
  useEffect(() => {
    fetchPatients();
    fetchDoctors();
    apiFetch<OrgOption[]>('/organizations').then(setOrgs).catch(() => {});
  }, [fetchPatients, fetchDoctors]);

  // Filters
  const [nameSearch,   setNameSearch]   = useState('');
  const [orgFilter,    setOrgFilter]    = useState('');

  // Assign modal state
  const [assignModal, setAssignModal] = useState<{ doctorId: string; doctorName: string; doctorOrgId: string | null } | null>(null);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null); // "patientId:doctorId"

  // Derived: patients that have no doctor assigned yet
  const unassigned = useMemo(
    () => patients.filter((p) => !p.isAssigned),
    [patients],
  );

  // Filtered doctors list
  const filteredDoctors = useMemo(
    () => doctors.filter((d) => {
      const matchName = !nameSearch || d.name.toLowerCase().includes(nameSearch.toLowerCase());
      const matchOrg  = !orgFilter  || d.organizationName === orgFilter;
      return matchName && matchOrg;
    }),
    [doctors, nameSearch, orgFilter],
  );

  // Patients assignable to a given doctor:
  //   - must be in the SAME org as the doctor
  //   - must not already be assigned to ANY doctor (1-doctor rule)
  const assignablePatientsFor = (_doctorId: string, doctorOrgId: string | null) =>
    patients.filter((p) => {
      const hasAnyDoctor = p.isAssigned ?? (p.assignedDoctors != null && p.assignedDoctors.length > 0);
      const sameOrg      = !doctorOrgId || p.organizationId === doctorOrgId;
      return !hasAnyDoctor && sameOrg;
    });

  const handleAssign = async () => {
    if (!assignModal || !selectedPatient) return;
    setIsSaving(true);
    try {
      await addCareTeamMember(selectedPatient, assignModal.doctorId, 'primary');
      await fetchPatients();
      setAssignModal(null);
      setSelectedPatient('');
      toast.success('Patient assigned', `Patient has been assigned to ${assignModal.doctorName}.`);
    } catch (err) {
      toast.error('Assignment failed', (err as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUnassign = async (patientId: string, doctorId: string, patientName: string) => {
    const key = `${patientId}:${doctorId}`;
    setRemovingId(key);
    try {
      await removeCareTeamMember(patientId, doctorId);
      await fetchPatients();
      toast.success('Unassigned', `${patientName} removed from care team.`);
    } catch (err) {
      toast.error('Remove failed', (err as Error).message);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="Assignments" fallbackRole="admin">
        <div className="space-y-6 max-w-7xl mx-auto">

          {/* Unassigned patients banner */}
          {unassigned.length > 0 && (
            <Card variant="bordered">
              <CardHeader
                title="Unassigned Patients"
                description="These patients have no assigned doctor yet."
                className="mb-3"
              />
              <div className="flex flex-wrap gap-2">
                {unassigned.map((p) => (
                  <span key={p.id} className="rounded-full bg-warning-bg px-3 py-1.5 text-sm font-medium text-warning">
                    {p.name}
                  </span>
                ))}
              </div>
            </Card>
          )}
          {unassigned.length === 0 && (
            <div className="p-4 bg-normal-bg border border-normal/20 rounded-xl text-sm text-normal font-medium">
              ✓ All patients are assigned to at least one doctor.
            </div>
          )}

          {/* Search + filter controls */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              type="search"
              placeholder="Search doctors by name…"
              value={nameSearch}
              onChange={(e) => setNameSearch(e.target.value)}
              leftIcon={
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              }
              className="h-10 sm:w-64"
            />
            <select
              value={orgFilter}
              onChange={(e) => setOrgFilter(e.target.value)}
              className="ui-input-base h-10 px-3 text-sm min-w-[160px]"
              aria-label="Filter by organization"
            >
              <option value="">All Organizations</option>
              {orgs.map((o) => <option key={o.id} value={o.name}>{o.name}</option>)}
            </select>
          </div>

          {/* Doctor cards */}
          <div className="grid sm:grid-cols-2 gap-5">
            {filteredDoctors.map((doctor) => {
              const assignedPatients = patients.filter(
                (p) => p.assignedDoctors?.some((d) => d.id === doctor.id),
              );
              return (
                <Card key={doctor.id}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-linear-to-br from-navy to-sky-dark flex items-center justify-center text-on-brand font-bold text-sm">
                      {doctor.name.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-text-primary truncate">{doctor.name}</p>
                      <p className="text-xs text-text-muted truncate">
                        {doctor.organizationName ?? doctor.organizationId ?? 'No org'}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-sky-pale px-2 py-1 text-xs text-text-muted">
                      {assignedPatients.length} patient{assignedPatients.length !== 1 ? 's' : ''}
                    </span>
                  </div>

                  <div className="mb-4 space-y-2">
                    {assignedPatients.map((p) => {
                      const key = `${p.id}:${doctor.id}`;
                      return (
                        <div key={p.id} className="flex items-center justify-between rounded-xl border border-card-border bg-surface-muted/40 px-3 py-2">
                          <span className="text-sm font-medium text-text-primary truncate mr-2">{p.name}</span>
                          <div className="flex items-center gap-2 shrink-0">
                            <StatusBadge status={p.status} />
                            <button
                              type="button"
                              aria-label={`Unassign ${p.name}`}
                              title={`Unassign ${p.name}`}
                              disabled={removingId === key}
                              onClick={() => handleUnassign(p.id, doctor.id, p.name)}
                              className="rounded-md px-2 py-1 text-xs text-text-muted transition-colors hover:bg-critical/10 hover:text-critical disabled:opacity-40"
                            >
                              {removingId === key ? '…' : '✕'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {assignedPatients.length === 0 && (
                      <p className="text-sm text-text-muted text-center py-2">No patients assigned</p>
                    )}
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      setAssignModal({ doctorId: doctor.id, doctorName: doctor.name, doctorOrgId: doctor.organizationId ?? null });
                      setSelectedPatient('');
                    }}
                  >
                    + Assign Patient
                  </Button>
                </Card>
              );
            })}

            {filteredDoctors.length === 0 && (
              <p className="col-span-2 text-center text-text-muted py-8">No doctors match the current filters.</p>
            )}
          </div>

          {/* Assign patient modal */}
          <Modal
            isOpen={!!assignModal}
            onClose={() => setAssignModal(null)}
            title={`Assign Patient to ${assignModal?.doctorName}`}
            size="sm"
          >
            {assignModal && (() => {
              const options = assignablePatientsFor(assignModal.doctorId, assignModal.doctorOrgId);
              return (
                <div className="space-y-4">
                  {options.length === 0 ? (
                    <p className="text-sm text-text-muted py-4 text-center">
                      No unassigned patients in the same organization as this doctor.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      <label htmlFor="assignment-patient" className="ui-label">Select Patient</label>
                      <select
                        id="assignment-patient"
                        value={selectedPatient}
                        onChange={(e) => setSelectedPatient(e.target.value)}
                        className="ui-input-base w-full px-4 text-sm"
                      >
                        <option value="">Choose patient…</option>
                        {options.map((p) => (
                          <option key={p.id} value={p.id}>{p.name} — {p.status}</option>
                        ))}
                      </select>
                      <p className="text-sm text-text-muted">
                        Only unassigned patients from the same organization are shown.
                      </p>
                    </div>
                  )}
                  <div className="flex justify-end gap-3 border-t border-card-border pt-4">
                    <Button variant="secondary" onClick={() => setAssignModal(null)}>Cancel</Button>
                    {options.length > 0 && (
                      <Button variant="primary" disabled={!selectedPatient || isSaving} onClick={handleAssign}>
                        {isSaving ? 'Saving…' : 'Assign'}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })()}
          </Modal>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
