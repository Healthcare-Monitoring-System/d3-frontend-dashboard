'use client';

import { useState, useMemo } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { mockPatients, mockDoctors } from '@/lib/api/mock/mockData';
import { useDebounce } from '@/hooks/useDebounce';

type Tab = 'doctors' | 'patients';

interface EditTarget {
  id: string;
  name: string;
  email: string;
  extra: string; // specialization or condition
}

export default function AdminUsersPage() {
  const [tab, setTab]             = useState<Tab>('doctors');
  const [search, setSearch]       = useState('');
  const debouncedSearch = useDebounce(search);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // New-user form state
  const [newName,  setNewName]  = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole,  setNewRole]  = useState<'doctor' | 'patient'>('doctor');
  const [newExtra, setNewExtra] = useState('');

  const baseRows = useMemo(
    () =>
      tab === 'doctors'
        ? mockDoctors.map((d) => ({ id: d.id, name: d.name, email: d.email, extra: d.specialization, created: d.created ?? '—' }))
        : mockPatients.map((p) => ({ id: p.id, name: p.name, email: p.email, extra: p.condition,        created: p.admissionDate })),
    [tab]
  );

  const filtered = useMemo(
    () =>
      baseRows.filter(
        (r) =>
          r.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
          r.email.toLowerCase().includes(debouncedSearch.toLowerCase())
      ),
    [baseRows, debouncedSearch]
  );

  const handleCreate = () => {
    // In production: API call to create user
    setShowCreate(false);
    setNewName(''); setNewEmail(''); setNewExtra('');
  };

  const handleEdit = () => {
    // In production: API call to update user
    setEditTarget(null);
  };

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="User Management">
        <div className="space-y-5 max-w-7xl mx-auto">
          {/* Tab bar + search + create */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex gap-1 bg-sky-pale rounded-xl p-1">
              {(['doctors', 'patients'] as Tab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => { setTab(t); setSearch(''); }}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${tab === t ? 'bg-surface text-navy shadow-sm' : 'text-text-muted hover:text-text-primary'}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="search"
                  placeholder="Search by name or email…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 h-10 rounded-xl border border-card-border bg-surface text-text-primary placeholder:text-text-muted text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                />
              </div>
              <Button variant="primary" size="sm" onClick={() => setShowCreate(true)}>
                + Create New
              </Button>
            </div>
          </div>

          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-card-border bg-sky-pale">
                    <th className="px-4 py-3 text-left font-semibold text-text-primary">Name</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden sm:table-cell">Email</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden md:table-cell">
                      {tab === 'doctors' ? 'Specialization' : 'Condition'}
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden lg:table-cell">
                      {tab === 'doctors' ? 'Created' : 'Admitted'}
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-text-primary">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-text-muted text-sm">
                        No {tab} match &ldquo;{search}&rdquo;
                      </td>
                    </tr>
                  ) : (
                    filtered.map((u) => (
                      <tr key={u.id} className="hover:bg-sky-pale transition-colors">
                        <td className="px-4 py-3 font-medium text-text-primary">{u.name}</td>
                        <td className="px-4 py-3 text-text-muted hidden sm:table-cell">{u.email}</td>
                        <td className="px-4 py-3 text-text-muted hidden md:table-cell">{u.extra}</td>
                        <td className="px-4 py-3 text-text-muted hidden lg:table-cell">{u.created}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setEditTarget({ id: u.id, name: u.name, email: u.email, extra: u.extra })}
                              className="text-xs text-sky-dark hover:text-navy font-medium transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(u.id)}
                              className="text-xs text-critical hover:text-critical/80 font-medium transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {filtered.length > 0 && (
              <p className="px-4 pt-3 text-xs text-text-muted border-t border-card-border">
                {filtered.length} {tab} shown
              </p>
            )}
          </Card>

          {/* Create user modal */}
          <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New User" size="md">
            <div className="space-y-4">
              <div>
                <label htmlFor="cu-name" className="block text-sm font-semibold text-text-primary mb-1.5">Full Name</label>
                <input id="cu-name" type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Dr. John Smith" className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
              </div>
              <div>
                <label htmlFor="cu-email" className="block text-sm font-semibold text-text-primary mb-1.5">Email</label>
                <input id="cu-email" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="john@example.com" className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
              </div>
              <div>
                <label htmlFor="cu-role" className="block text-sm font-semibold text-text-primary mb-1.5">Role</label>
                <select id="cu-role" value={newRole} onChange={(e) => setNewRole(e.target.value as 'doctor' | 'patient')} className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky">
                  <option value="doctor">Doctor</option>
                  <option value="patient">Patient</option>
                </select>
              </div>
              <div>
                <label htmlFor="cu-extra" className="block text-sm font-semibold text-text-primary mb-1.5">{newRole === 'doctor' ? 'Specialization' : 'Condition'}</label>
                <input id="cu-extra" type="text" value={newExtra} onChange={(e) => setNewExtra(e.target.value)} placeholder={newRole === 'doctor' ? 'e.g. Cardiology' : 'e.g. Cardiac Monitoring'} className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button>
                <Button variant="primary" disabled={!newName || !newEmail} onClick={handleCreate}>Create User</Button>
              </div>
            </div>
          </Modal>

          {/* Edit user modal */}
          <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="Edit User" size="md">
            {editTarget && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="eu-name" className="block text-sm font-semibold text-text-primary mb-1.5">Full Name</label>
                  <input id="eu-name" type="text" defaultValue={editTarget.name} onChange={(e) => setEditTarget({ ...editTarget, name: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
                </div>
                <div>
                  <label htmlFor="eu-email" className="block text-sm font-semibold text-text-primary mb-1.5">Email</label>
                  <input id="eu-email" type="email" defaultValue={editTarget.email} onChange={(e) => setEditTarget({ ...editTarget, email: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
                </div>
                <div>
                  <label htmlFor="eu-extra" className="block text-sm font-semibold text-text-primary mb-1.5">{tab === 'doctors' ? 'Specialization' : 'Condition'}</label>
                  <input id="eu-extra" type="text" defaultValue={editTarget.extra} onChange={(e) => setEditTarget({ ...editTarget, extra: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="secondary" onClick={() => setEditTarget(null)}>Cancel</Button>
                  <Button variant="primary" onClick={handleEdit}>Save Changes</Button>
                </div>
              </div>
            )}
          </Modal>

          {/* Delete confirmation modal */}
          <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Confirm Delete" size="sm">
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

