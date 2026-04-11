'use client';

import { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { mockPatients } from '@/lib/api/mock/mockData';

type Tab = 'doctors' | 'patients';

const mockDoctors = [
  { id: 'D001', name: 'Dr. Sarah Johnson', email: 'doctor@test.com', role: 'doctor', specialization: 'Cardiology', created: '2026-01-10' },
  { id: 'D002', name: 'Dr. Michael Chen', email: 'mchen@test.com', role: 'doctor', specialization: 'Neurology', created: '2026-02-05' },
];

export default function AdminUsersPage() {
  const [tab, setTab] = useState<Tab>('doctors');
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const users = tab === 'doctors' ? mockDoctors : mockPatients.map((p) => ({
    id: p.id,
    name: p.name,
    email: p.email,
    role: 'patient',
    specialization: p.condition,
    created: p.admissionDate,
  }));

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="User Management">
        <div className="space-y-5 max-w-7xl mx-auto">
          {/* Tab bar + actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex gap-1 bg-sky-pale rounded-xl p-1">
              {(['doctors', 'patients'] as Tab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${tab === t ? 'bg-surface text-navy shadow-sm' : 'text-text-muted hover:text-text-primary'}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <Button variant="primary" size="sm" onClick={() => setShowModal(true)}>
              + Create New
            </Button>
          </div>

          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-card-border bg-sky-pale">
                    <th className="px-4 py-3 text-left font-semibold text-text-primary">Name</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden sm:table-cell">Email</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden md:table-cell">{tab === 'doctors' ? 'Specialization' : 'Condition'}</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden lg:table-cell">Created</th>
                    <th className="px-4 py-3 text-right font-semibold text-text-primary">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-sky-pale transition-colors">
                      <td className="px-4 py-3 font-medium text-text-primary">{u.name}</td>
                      <td className="px-4 py-3 text-text-muted hidden sm:table-cell">{u.email}</td>
                      <td className="px-4 py-3 text-text-muted hidden md:table-cell">{u.specialization}</td>
                      <td className="px-4 py-3 text-text-muted hidden lg:table-cell">{u.created}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button className="text-xs text-sky-dark hover:text-navy font-medium transition-colors">Edit</button>
                          <button
                            onClick={() => setDeleteConfirm(u.id)}
                            className="text-xs text-critical hover:text-red-700 font-medium transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Create user modal */}
          <Modal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            title="Create New User"
            size="md"
          >
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">Full Name</label>
                <input type="text" placeholder="John Smith" className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">Email</label>
                <input type="email" placeholder="john@example.com" className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">Role</label>
                <select className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky">
                  <option value="doctor">Doctor</option>
                  <option value="patient">Patient</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button variant="primary" onClick={() => setShowModal(false)}>Create User</Button>
              </div>
            </div>
          </Modal>

          {/* Delete confirmation modal */}
          <Modal
            isOpen={!!deleteConfirm}
            onClose={() => setDeleteConfirm(null)}
            title="Confirm Delete"
            size="sm"
          >
            <p className="text-text-muted mb-5">Are you sure you want to delete this user? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
              <Button variant="danger" onClick={() => setDeleteConfirm(null)}>Delete</Button>
            </div>
          </Modal>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
