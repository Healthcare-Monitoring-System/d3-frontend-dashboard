'use client';

import { useState, useMemo, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Table, type Column } from '@/components/ui/Table';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/notifications/ToastProvider';
import { usePatientStore } from '@/lib/stores/patientStore';
import { useDoctorStore } from '@/lib/stores/doctorStore';
import { useDebounce } from '@/hooks/useDebounce';
import { createUser, deleteUser, updateProfile } from '@/lib/api/backend/profileApi';
import { useAuthStore } from '@/lib/stores/authStore';

type Tab = 'doctors' | 'patients';

interface EditTarget {
  id: string;
  name: string;
  email: string;
  extra: string;
}

export default function HAdminUsersPage() {
  const toast = useToast();
  const { user: authUser } = useAuthStore();
  const { patients, fetchPatients } = usePatientStore();
  const { doctors, fetchDoctors } = useDoctorStore();

  useEffect(() => { fetchPatients(); fetchDoctors(); }, [fetchPatients, fetchDoctors]);

  const [tab, setTab]           = useState<Tab>('doctors');
  const [search, setSearch]     = useState('');
  const debouncedSearch         = useDebounce(search);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [newName,     setNewName]     = useState('');
  const [newEmail,    setNewEmail]    = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole,     setNewRole]     = useState<'doctor' | 'patient'>('doctor');
  const [newExtra,    setNewExtra]    = useState('');

  const orgId = authUser?.organizationId;

  const baseRows = useMemo(
    () =>
      tab === 'doctors'
        ? doctors
            .filter((d) => !orgId || d.organizationId === orgId)
            .map((d) => ({ id: d.id, name: d.name, email: d.email, extra: d.specialization ?? '', organizationName: d.organizationName ?? '—', created: d.created ?? '—' }))
        : patients
            .filter((p) => !orgId || p.organizationId === orgId)
            .map((p) => ({ id: p.id, name: p.name, email: p.email, extra: p.condition, organizationName: p.organizationName ?? '—', created: (p.lastUpdated ?? '').split('T')[0] })),
    [tab, patients, doctors, orgId],
  );

  const filtered = useMemo(
    () =>
      baseRows.filter(
        (r) =>
          r.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
          r.email.toLowerCase().includes(debouncedSearch.toLowerCase()),
      ),
    [baseRows, debouncedSearch],
  );

  const userColumns = useMemo<Column<(typeof filtered)[number]>[]>(
    () => [
      {
        key: 'name',
        header: 'Name',
        sortable: true,
        render: (u) => (
          <div className="space-y-1">
            <div className="font-semibold text-text-primary">{u.name}</div>
            <div className="text-xs text-text-muted sm:hidden">{u.email}</div>
          </div>
        ),
      },
      {
        key: 'email',
        header: 'Email',
        sortable: true,
        className: 'hidden sm:table-cell',
        render: (u) => <span className="text-text-secondary">{u.email}</span>,
      },
      {
        key: 'extra',
        header: tab === 'doctors' ? 'Specialization' : 'Condition',
        sortable: true,
        className: 'hidden md:table-cell',
        render: (u) => <span className="text-text-secondary">{u.extra}</span>,
      },
      {
        key: 'created',
        header: tab === 'doctors' ? 'Created' : 'Admitted',
        sortable: true,
        className: 'hidden lg:table-cell',
        render: (u) => <span className="text-text-muted">{u.created}</span>,
      },
      {
        key: 'actions',
        header: 'Actions',
        className: 'text-right',
        render: (u) => (
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => setEditTarget({ id: u.id, name: u.name, email: u.email, extra: u.extra })}
              className="text-xs font-medium text-sky-dark transition-colors hover:text-navy"
            >
              Edit
            </button>
            <button
              onClick={() => setDeleteConfirm(u.id)}
              className="text-xs font-medium text-critical transition-colors hover:text-critical/80"
            >
              Delete
            </button>
          </div>
        ),
      },
    ],
    [tab],
  );

  const handleCreate = async () => {
    if (!newName || !newEmail || !newPassword) return;
    setIsSaving(true);
    try {
      const parts = newName.trim().split(' ');
      await createUser({
        firstName: parts[0] ?? newName,
        lastName: parts.slice(1).join(' ') || '-',
        email: newEmail,
        password: newPassword,
        role: newRole,
        condition: newRole === 'patient' ? newExtra : undefined,
        specialization: newRole === 'doctor' ? newExtra : undefined,
        organizationId: orgId,
      });
      setShowCreate(false);
      setNewName(''); setNewEmail(''); setNewPassword(''); setNewExtra('');
      if (newRole === 'doctor') fetchDoctors(); else fetchPatients();
      toast.success('User created', `${newName} was created successfully.`);
    } catch (err) {
      toast.error('User creation failed', (err as Error).message || 'Try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = async () => {
    if (!editTarget) return;
    setIsSaving(true);
    try {
      const parts = editTarget.name.trim().split(' ');
      await updateProfile(editTarget.id, {
        firstName: parts[0] ?? editTarget.name,
        lastName: parts.slice(1).join(' ') || '-',
      });
      setEditTarget(null);
      if (tab === 'doctors') fetchDoctors(); else fetchPatients();
      toast.success('User updated', `${editTarget.name} was updated successfully.`);
    } catch (err) {
      toast.error('Update failed', (err as Error).message || 'Try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setIsSaving(true);
    try {
      await deleteUser(deleteConfirm);
      setDeleteConfirm(null);
      if (tab === 'doctors') fetchDoctors(); else fetchPatients();
      toast.success('User removed', 'The selected user was removed successfully.');
    } catch (err) {
      toast.error('Delete failed', (err as Error).message || 'Try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <RoleLayout allowedRole="h_admin">
      <DashboardShell title="User Management" fallbackRole="h_admin">
        <div className="space-y-5 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <SegmentedControl<Tab>
              ariaLabel="User type"
              value={tab}
              onChange={(nextTab) => { setTab(nextTab); setSearch(''); }}
              options={[
                { value: 'doctors', label: 'Doctors' },
                { value: 'patients', label: 'Patients' },
              ]}
            />
            <div className="flex gap-2 w-full sm:w-auto">
              <Input
                type="search"
                placeholder="Search by name or email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                }
                className="h-10 sm:w-56"
                fullWidth
              />
              <Button variant="primary" size="sm" onClick={() => setShowCreate(true)}>+ Create New</Button>
            </div>
          </div>

          <Card>
            <Table
              data={filtered}
              columns={userColumns}
              caption={`${tab} management table showing name, email, metadata, and actions.`}
            />
            {filtered.length > 0 && (
              <p className="px-4 pt-3 text-xs text-text-muted border-t border-card-border">
                {filtered.length} {tab} shown
              </p>
            )}
          </Card>

          {/* Create user modal */}
          <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New User" size="md">
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Input id="cu-name" type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Dr. John Smith" label="Full Name" helperText="Displayed in dashboards, assignments, and reports." fullWidth />
                <Input id="cu-email" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="john@example.com" label="Email" helperText="Used for account access and notifications." fullWidth />
              </div>
              <Input id="cu-password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter initial password" label="Password" helperText="User can change this after first login." fullWidth />
              <div className="space-y-1.5">
                <label htmlFor="cu-role" className="ui-label">Role</label>
                <select id="cu-role" value={newRole} onChange={(e) => setNewRole(e.target.value as 'doctor' | 'patient')} className="ui-input-base w-full px-4 text-sm">
                  <option value="doctor">Doctor</option>
                  <option value="patient">Patient</option>
                </select>
                <p className="text-sm text-text-muted">Role controls the extra profile field and dashboard access only.</p>
              </div>
              <Input
                id="cu-extra"
                type="text"
                value={newExtra}
                onChange={(e) => setNewExtra(e.target.value)}
                placeholder={newRole === 'doctor' ? 'e.g. Cardiology' : 'e.g. Cardiac Monitoring'}
                label={newRole === 'doctor' ? 'Specialization' : 'Condition'}
                fullWidth
              />
              <div className="rounded-xl bg-sky-pale px-4 py-3 text-sm text-text-secondary">
                This user will be automatically assigned to your organization.
              </div>
              <div className="flex justify-end gap-3 border-t border-card-border pt-4">
                <Button variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button>
                <Button variant="primary" disabled={!newName || !newEmail || !newPassword} isLoading={isSaving} onClick={handleCreate}>Create User</Button>
              </div>
            </div>
          </Modal>

          {/* Edit user modal */}
          <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="Edit User" size="md">
            {editTarget && (
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Input id="eu-name" type="text" defaultValue={editTarget.name} onChange={(e) => setEditTarget({ ...editTarget, name: e.target.value })} label="Full Name" fullWidth />
                  <Input id="eu-email" type="email" defaultValue={editTarget.email} onChange={(e) => setEditTarget({ ...editTarget, email: e.target.value })} label="Email" fullWidth />
                </div>
                <Input id="eu-extra" type="text" defaultValue={editTarget.extra} onChange={(e) => setEditTarget({ ...editTarget, extra: e.target.value })} label={tab === 'doctors' ? 'Specialization' : 'Condition'} fullWidth />
                <div className="flex justify-end gap-3 border-t border-card-border pt-4">
                  <Button variant="secondary" onClick={() => setEditTarget(null)}>Cancel</Button>
                  <Button variant="primary" isLoading={isSaving} onClick={handleEdit}>Save Changes</Button>
                </div>
              </div>
            )}
          </Modal>

          {/* Delete confirmation modal */}
          <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Confirm Delete" size="sm">
            <p className="text-text-muted mb-5">Are you sure you want to delete this user? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
              <Button variant="danger" isLoading={isSaving} onClick={handleDelete}>Delete</Button>
            </div>
          </Modal>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
