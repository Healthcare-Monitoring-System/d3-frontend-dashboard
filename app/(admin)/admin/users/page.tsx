"use client";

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
import { apiFetch } from '@/lib/api/backend/http';

type Tab = "doctors" | "patients";

interface OrgOption { id: string; name: string; }

interface EditTarget {
  id: string;
  name: string;
  email: string;
  extra: string; // specialization or condition
}

interface HospitalAdminUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "h_admin";
  hospitalId: string;
  hospitalName: string;
  status: "active" | "inactive";
}

const HOSPITAL_OPTIONS: { id: string; name: string }[] = [
  { id: "1", name: "Demo General Hospital" },
  { id: "2", name: "Northwell Medical Center" },
  { id: "3", name: "City Heart Institute" },
];

export default function AdminUsersPage() {
  const toast = useToast();
  const { patients, fetchPatients } = usePatientStore();
  const { doctors, fetchDoctors } = useDoctorStore();
  useEffect(() => {
    fetchPatients();
    fetchDoctors();
  }, [fetchPatients, fetchDoctors]);
  const [tab, setTab] = useState<Tab>("doctors");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [orgFilter, setOrgFilter] = useState('');
  const [orgs, setOrgs]           = useState<OrgOption[]>([]);
  useEffect(() => {
    apiFetch<OrgOption[]>('/organizations').then(setOrgs).catch(() => {});
  }, []);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const { user: authUser } = useAuthStore();
  const [isSaving, setIsSaving] = useState(false);

  // New-user form state
  const [newName,  setNewName]  = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole,  setNewRole]  = useState<'doctor' | 'patient'>('doctor');
  const [newExtra, setNewExtra] = useState('');

  const baseRows = useMemo(
    () =>
      tab === 'doctors'
        ? doctors.map((d) => ({ id: d.id, name: d.name, email: d.email, extra: d.specialization ?? '', organizationName: d.organizationName ?? '—', created: d.created ?? '—' }))
        : patients.map((p) => ({ id: p.id, name: p.name, email: p.email, extra: p.condition, organizationName: p.organizationName ?? '—', created: (p.lastUpdated ?? '').split('T')[0] })),
    [tab, patients, doctors]
  );

  const filtered = useMemo(
    () =>
      baseRows.filter(
        (r) =>
          (r.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
           r.email.toLowerCase().includes(debouncedSearch.toLowerCase())) &&
          (!orgFilter || r.organizationName === orgFilter),
      ),
    [baseRows, debouncedSearch, orgFilter]
  );

  const userColumns = useMemo<Column<(typeof filtered)[number]>[]>(
    () => [
      {
        key: "name",
        header: "Name",
        sortable: true,
        render: (user) => (
          <div className="space-y-1">
            <div className="font-semibold text-text-primary">{user.name}</div>
            <div className="text-xs text-text-muted sm:hidden">
              {user.email}
            </div>
          </div>
        ),
      },
      {
        key: "email",
        header: "Email",
        sortable: true,
        className: "hidden sm:table-cell",
        render: (user) => (
          <span className="text-text-secondary">{user.email}</span>
        ),
      },
      {
        key: "extra",
        header: tab === "doctors" ? "Specialization" : "Condition",
        sortable: true,
        className: "hidden md:table-cell",
        render: (user) => (
          <span className="text-text-secondary">{user.extra}</span>
        ),
      },
      {
        key: 'organizationName',
        header: 'Organization',
        sortable: true,
        className: 'hidden lg:table-cell',
        render: (user) => <span className="text-text-secondary">{user.organizationName}</span>,
      },
      {
        key: 'created',
        header: tab === 'doctors' ? 'Created' : 'Admitted',
        sortable: true,
        className: "hidden lg:table-cell",
        render: (user) => (
          <span className="text-text-muted">{user.created}</span>
        ),
      },
      {
        key: "actions",
        header: "Actions",
        className: "text-right",
        render: (user) => (
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() =>
                setEditTarget({
                  id: user.id,
                  name: user.name,
                  email: user.email,
                  extra: user.extra,
                })
              }
              className="text-xs font-medium text-sky-dark transition-colors hover:text-navy"
            >
              Edit
            </button>
            <button
              onClick={() => setDeleteConfirm(user.id)}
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
        organizationId: authUser?.organizationId,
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

  const handleCreateHospitalAdmin = () => {
    const hospital =
      HOSPITAL_OPTIONS.find((item) => item.id === newHaHospitalId) ??
      HOSPITAL_OPTIONS[0];
    const next: HospitalAdminUser = {
      id: `ha-${Date.now()}`,
      name: newHaName,
      email: newHaEmail.toLowerCase(),
      phone: newHaPhone,
      role: "h_admin",
      hospitalId: hospital.id,
      hospitalName: hospital.name,
      status: "active",
    };

    setHospitalAdmins((prev) => [next, ...prev]);
    setNewHaName("");
    setNewHaEmail("");
    setNewHaPhone("");
    setNewHaHospitalId(HOSPITAL_OPTIONS[0].id);
    toast.success(
      "Hospital admin created",
      `${next.name} assigned to ${next.hospitalName}.`,
    );
  };

  const handleUpdateHospitalAssignment = () => {
    if (!editHospitalTarget) return;
    const hospital =
      HOSPITAL_OPTIONS.find((item) => item.id === newHaHospitalId) ??
      HOSPITAL_OPTIONS[0];

    setHospitalAdmins((prev) =>
      prev.map((admin) =>
        admin.id === editHospitalTarget
          ? {
              ...admin,
              hospitalId: hospital.id,
              hospitalName: hospital.name,
            }
          : admin,
      ),
    );
    setEditHospitalTarget(null);
    toast.success("Hospital updated", `Assignment moved to ${hospital.name}.`);
  };

  const handleRemoveHospitalAssignment = (id: string) => {
    setHospitalAdmins((prev) => prev.filter((admin) => admin.id !== id));
    toast.success(
      "Hospital admin removed",
      "Hospital admin assignment was removed.",
    );
  };

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="User Management" fallbackRole="admin">
        <div className="space-y-5 max-w-7xl mx-auto">
          {/* Tab bar + search + create */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <SegmentedControl<Tab>
              ariaLabel="User type"
              value={tab}
              onChange={(nextTab) => {
                setTab(nextTab);
                setSearch("");
              }}
              options={[
                { value: "doctors", label: "Doctors" },
                { value: "patients", label: "Patients" },
              ]}
            />
            <div className="flex gap-2 w-full sm:w-auto">
              <Input
                type="search"
                placeholder="Search by name or email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                }
                className="h-10 sm:w-56"
                fullWidth
              />
              <select
                value={orgFilter}
                onChange={(e) => setOrgFilter(e.target.value)}
                className="ui-input-base h-10 px-3 text-sm min-w-[140px]"
                aria-label="Filter by organization"
              >
                <option value="">All Orgs</option>
                {orgs.map((o) => <option key={o.id} value={o.name}>{o.name}</option>)}
              </select>
              <Button variant="primary" size="sm" className="w-full" onClick={() => setShowCreate(true)}>
                + Create New
              </Button>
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

          <Card>
            <div className="space-y-5">
              <div className="space-y-1">
                <h2 className="text-lg font-heading font-semibold text-text-primary">
                  Hospital Admin Assignment Management
                </h2>
                <p className="text-sm text-text-secondary">
                  Create hospital admin users and assign them to hospitals.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  id="ha-name"
                  label="Full Name"
                  value={newHaName}
                  onChange={(e) => setNewHaName(e.target.value)}
                  placeholder="e.g. Priya Hospital Manager"
                  fullWidth
                />
                <Input
                  id="ha-email"
                  type="email"
                  label="Email"
                  value={newHaEmail}
                  onChange={(e) => setNewHaEmail(e.target.value)}
                  placeholder="hospitaladmin@demo.com"
                  fullWidth
                />
                <Input
                  id="ha-phone"
                  label="Phone"
                  value={newHaPhone}
                  onChange={(e) => setNewHaPhone(e.target.value)}
                  placeholder="+91 98765 42100"
                  fullWidth
                />
                <div className="space-y-1.5">
                  <label htmlFor="ha-hospital" className="ui-label">
                    Hospital
                  </label>
                  <select
                    id="ha-hospital"
                    value={newHaHospitalId}
                    onChange={(e) => setNewHaHospitalId(e.target.value)}
                    className="ui-input-base w-full px-4 text-sm"
                  >
                    {HOSPITAL_OPTIONS.map((hospital) => (
                      <option key={hospital.id} value={hospital.id}>
                        {hospital.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-card-border pt-4">
                <p className="text-sm text-text-muted">
                  Role will be set automatically as h_admin.
                </p>
                <Button
                  variant="primary"
                  onClick={handleCreateHospitalAdmin}
                  disabled={!newHaName || !newHaEmail || !newHaPhone}
                >
                  Save Hospital Admin
                </Button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-card-border">
                <table className="w-full min-w-[42rem] text-sm">
                  <thead className="bg-surface-muted border-b border-card-border">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary">
                        Name
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary">
                        Email
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary">
                        Role
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary">
                        Assigned Hospital
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary">
                        Status
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-text-secondary">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-card-border">
                    {hospitalAdmins.map((admin) => (
                      <tr
                        key={admin.id}
                        className="hover:bg-surface-alt transition-colors"
                      >
                        <td className="px-4 py-3 font-semibold text-text-primary">
                          {admin.name}
                        </td>
                        <td className="px-4 py-3 text-text-secondary">
                          {admin.email}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center rounded-full bg-warning-bg px-2.5 py-1 text-xs font-semibold text-warning">
                            {admin.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-text-secondary">
                          {admin.hospitalName}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center rounded-full bg-normal-bg px-2.5 py-1 text-xs font-semibold text-normal">
                            {admin.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-3">
                            <button
                              className="text-xs font-medium text-sky-dark transition-colors hover:text-navy"
                              onClick={() => {
                                setEditHospitalTarget(admin.id);
                                setNewHaHospitalId(admin.hospitalId);
                              }}
                            >
                              Edit Hospital
                            </button>
                            <button
                              className="text-xs font-medium text-critical transition-colors hover:text-critical/80"
                              onClick={() =>
                                handleRemoveHospitalAssignment(admin.id)
                              }
                            >
                              Remove Assignment
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {editHospitalTarget && (
                <div className="rounded-xl border border-card-border bg-surface p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-text-secondary">
                      Update assigned hospital for selected hospital admin.
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => setEditHospitalTarget(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="primary"
                        onClick={handleUpdateHospitalAssignment}
                      >
                        Save Hospital
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Create user modal */}
          <Modal
            isOpen={showCreate}
            onClose={() => setShowCreate(false)}
            title="Create New User"
            size="md"
          >
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  id="cu-name"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Dr. John Smith"
                  label="Full Name"
                  helperText="Displayed in dashboards, assignments, and reports."
                  fullWidth
                />
                <Input
                  id="cu-email"
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="john@example.com"
                  label="Email"
                  helperText="Used for account access and notifications."
                  fullWidth
                />
              </div>
              <Input id="cu-password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter initial password" label="Password" helperText="User can change this after first login." fullWidth />
              <div className="space-y-1.5">
                <label htmlFor="cu-role" className="ui-label">
                  Role
                </label>
                <select
                  id="cu-role"
                  value={newRole}
                  onChange={(e) =>
                    setNewRole(e.target.value as "doctor" | "patient")
                  }
                  className="ui-input-base w-full px-4 text-sm"
                >
                  <option value="doctor">Doctor</option>
                  <option value="patient">Patient</option>
                </select>
                <p className="text-sm text-text-muted">
                  Role controls the extra profile field and dashboard access
                  only.
                </p>
              </div>
              <Input
                id="cu-extra"
                type="text"
                value={newExtra}
                onChange={(e) => setNewExtra(e.target.value)}
                placeholder={
                  newRole === "doctor"
                    ? "e.g. Cardiology"
                    : "e.g. Cardiac Monitoring"
                }
                label={newRole === "doctor" ? "Specialization" : "Condition"}
                helperText={
                  newRole === "doctor"
                    ? "Shown alongside doctor identity in care views."
                    : "Used in patient overview and monitoring cards."
                }
                fullWidth
              />
              <div className="flex justify-end gap-3 border-t border-card-border pt-4">
                <Button variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button>
                <Button variant="primary" disabled={!newName || !newEmail || !newPassword} isLoading={isSaving} onClick={handleCreate}>Create User</Button>
              </div>
            </div>
          </Modal>

          {/* Edit user modal */}
          <Modal
            isOpen={!!editTarget}
            onClose={() => setEditTarget(null)}
            title="Edit User"
            size="md"
          >
            {editTarget && (
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Input
                    id="eu-name"
                    type="text"
                    defaultValue={editTarget.name}
                    onChange={(e) =>
                      setEditTarget({ ...editTarget, name: e.target.value })
                    }
                    label="Full Name"
                    helperText="Visible anywhere this user is referenced."
                    fullWidth
                  />
                  <Input
                    id="eu-email"
                    type="email"
                    defaultValue={editTarget.email}
                    onChange={(e) =>
                      setEditTarget({ ...editTarget, email: e.target.value })
                    }
                    label="Email"
                    helperText="Leave access and notification behavior unchanged."
                    fullWidth
                  />
                </div>
                <Input
                  id="eu-extra"
                  type="text"
                  defaultValue={editTarget.extra}
                  onChange={(e) =>
                    setEditTarget({ ...editTarget, extra: e.target.value })
                  }
                  label={tab === "doctors" ? "Specialization" : "Condition"}
                  helperText={
                    tab === "doctors"
                      ? "Used on assignment and patient detail screens."
                      : "Used on patient overview and reporting surfaces."
                  }
                  fullWidth
                />
                <div className="flex justify-end gap-3 border-t border-card-border pt-4">
                  <Button variant="secondary" onClick={() => setEditTarget(null)}>Cancel</Button>
                  <Button variant="primary" isLoading={isSaving} onClick={handleEdit}>Save Changes</Button>
                </div>
              </div>
            )}
          </Modal>

          {/* Delete confirmation modal */}
          <Modal
            isOpen={!!deleteConfirm}
            onClose={() => setDeleteConfirm(null)}
            title="Confirm Delete"
            size="sm"
          >
            <p className="text-text-muted mb-5">
              Are you sure you want to delete this user? This action cannot be
              undone.
            </p>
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
