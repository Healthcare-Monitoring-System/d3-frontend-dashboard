'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/notifications/ToastProvider';
import { usePatientStore } from '@/lib/stores/patientStore';
import { useDoctorStore } from '@/lib/stores/doctorStore';
import { addCareTeamMember, removeCareTeamMember } from '@/lib/api/backend/careTeamApi';

export default function AdminAssignmentsPage() {
  const toast = useToast();
  const { patients, fetchPatients } = usePatientStore();
  const { doctors, fetchDoctors } = useDoctorStore();
  useEffect(() => { fetchPatients(); fetchDoctors(); }, [fetchPatients, fetchDoctors]);
  const [assignModal, setAssignModal] = useState<{ doctorId: string; doctorName: string } | null>(null);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const unassigned = patients.filter((p) => !p.assignedDoctor);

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

  const handleRemove = async (patientId: string, patientName: string) => {
    try {
      // Find the primary doctor for this patient and remove from care team
      const patient = patients.find((p) => p.id === patientId);
      const doctorId = patient?.assignedDoctor ?? patient?.assignedDoctors?.[0]?.id;
      if (doctorId) {
        await removeCareTeamMember(patientId, doctorId);
      }
      await fetchPatients();
      toast.success('Assignment removed', `${patientName} has been unassigned.`);
    } catch (err) {
      toast.error('Remove failed', (err as Error).message);
    }
  };

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="Assignments">
        <div className="space-y-6 max-w-7xl mx-auto">
          {unassigned.length > 0 && (
            <Card variant="bordered">
              <CardHeader
                title="Unassigned Patients"
                description="These patients still need an assigned doctor before they appear in the right care queues."
                className="mb-4"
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
              ✓ All patients are assigned to a doctor.
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-5">
            {doctors.map((doctor) => {
              const assignedPatients = patients.filter((p) => p.assignedDoctor === doctor.id);
              return (
                <Card key={doctor.id}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-linear-to-br from-navy to-sky-dark flex items-center justify-center text-on-brand font-bold">
                      {doctor.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-text-primary">{doctor.name}</p>
                      <p className="text-xs text-text-muted">{doctor.specialization}</p>
                    </div>
                    <span className="ml-auto rounded-full bg-sky-pale px-2 py-1 text-xs text-text-muted">
                      {assignedPatients.length} patient{assignedPatients.length !== 1 ? 's' : ''}
                    </span>
                  </div>

                  <div className="mb-4 space-y-2">
                    {assignedPatients.map((p) => (
                      <div key={p.id} className="flex items-center justify-between rounded-xl border border-card-border bg-surface-muted/40 px-3 py-2">
                        <span className="text-sm font-medium text-text-primary">{p.name}</span>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={p.status} />
                  <button
                    type="button"
                    aria-label={`Remove ${p.name} assignment`}
                    title={`Remove ${p.name} assignment`}
                    onClick={() => handleRemove(p.id, p.name)}
                    className="rounded-md px-2 py-1 text-xs text-text-muted transition-colors hover:bg-critical/10 hover:text-critical"
                  >
                    ✕
                          </button>
                        </div>
                      </div>
                    ))}
                    {assignedPatients.length === 0 && (
                      <p className="text-sm text-text-muted text-center py-2">No patients assigned</p>
                    )}
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    onClick={() => setAssignModal({ doctorId: doctor.id, doctorName: doctor.name })}
                  >
                    + Assign Patient
                  </Button>
                </Card>
              );
            })}
          </div>

          <Modal
            isOpen={!!assignModal}
            onClose={() => setAssignModal(null)}
            title={`Assign Patient to ${assignModal?.doctorName}`}
            size="sm"
          >
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="assignment-patient" className="ui-label">Select Patient</label>
                <select
                  id="assignment-patient"
                  value={selectedPatient}
                  onChange={(e) => setSelectedPatient(e.target.value)}
                  className="ui-input-base w-full px-4 text-sm"
                >
                  <option value="">Choose patient…</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.status})</option>
                  ))}
                </select>
                <p className="text-sm text-text-muted">Only the assignment target changes here. Existing patient data and routing stay untouched.</p>
              </div>
              <div className="flex justify-end gap-3 border-t border-card-border pt-4">
                <Button variant="secondary" onClick={() => setAssignModal(null)}>Cancel</Button>
                <Button variant="primary" disabled={!selectedPatient || isSaving} onClick={handleAssign}>
                  {isSaving ? 'Saving…' : 'Assign'}
                </Button>
              </div>
            </div>
          </Modal>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
