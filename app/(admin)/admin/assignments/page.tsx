'use client';

import { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { mockPatients } from '@/lib/api/mock/mockData';

const mockDoctors = [
  { id: 'D001', name: 'Dr. Sarah Johnson', specialty: 'Cardiology' },
  { id: 'D002', name: 'Dr. Michael Chen', specialty: 'Neurology' },
];

export default function AdminAssignmentsPage() {
  const [assignModal, setAssignModal] = useState<{ doctorId: string; doctorName: string } | null>(null);
  const [selectedPatient, setSelectedPatient] = useState('');

  const unassigned = mockPatients.filter((p) => !p.assignedDoctor);

  const handleAssign = () => {
    // In production: API call
    setAssignModal(null);
    setSelectedPatient('');
  };

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="Assignments">
        <div className="space-y-6 max-w-7xl mx-auto">
          {/* Unassigned patients */}
          {unassigned.length > 0 && (
            <Card variant="bordered">
              <h3 className="text-lg font-heading font-semibold text-warning mb-3">Unassigned Patients</h3>
              <div className="flex flex-wrap gap-2">
                {unassigned.map((p) => (
                  <span key={p.id} className="px-3 py-1.5 bg-warning-bg text-warning text-sm font-medium rounded-full">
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

          {/* Doctor cards with their patients */}
          <div className="grid sm:grid-cols-2 gap-5">
            {mockDoctors.map((doctor) => {
              const assignedPatients = mockPatients.filter((p) => p.assignedDoctor === doctor.id);
              return (
                <Card key={doctor.id}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-linear-to-br from-navy to-sky-dark flex items-center justify-center text-white font-bold">
                      {doctor.name.charAt(4)}
                    </div>
                    <div>
                      <p className="font-semibold text-text-primary">{doctor.name}</p>
                      <p className="text-xs text-text-muted">{doctor.specialty}</p>
                    </div>
                    <span className="ml-auto text-xs text-text-muted bg-sky-pale px-2 py-1 rounded-full">
                      {assignedPatients.length} patient{assignedPatients.length !== 1 ? 's' : ''}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    {assignedPatients.map((p) => (
                      <div key={p.id} className="flex items-center justify-between py-1.5 px-2 rounded-lg bg-sky-pale">
                        <span className="text-sm font-medium text-text-primary">{p.name}</span>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={p.status} />
                          <button className="text-xs text-text-muted hover:text-critical transition-colors">✕</button>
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

          {/* Assign modal */}
          <Modal
            isOpen={!!assignModal}
            onClose={() => setAssignModal(null)}
            title={`Assign Patient to ${assignModal?.doctorName}`}
            size="sm"
          >
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">Select Patient</label>
                <select
                  value={selectedPatient}
                  onChange={(e) => setSelectedPatient(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                >
                  <option value="">Choose patient…</option>
                  {mockPatients.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.status})</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="secondary" onClick={() => setAssignModal(null)}>Cancel</Button>
                <Button variant="primary" disabled={!selectedPatient} onClick={handleAssign}>Assign</Button>
              </div>
            </div>
          </Modal>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
