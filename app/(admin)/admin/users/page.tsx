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
import { deleteUser } from '@/lib/api/backend/profileApi';
import { apiFetch } from '@/lib/api/backend/http';

type Tab = 'doctors' | 'patients';

interface OrgOption { id: string; name: string; }

export default function AdminUsersPage() {
  const toast = useToast();
  const { patients, fetchPatients } = usePatientStore();
  const { doctors, fetchDoctors } = useDoctorStore();
  useEffect(() => { fetchPatients(); fetchDoctors(); }, [fetchPatients, fetchDoctors]);
  const [tab, setTab]             = useState<Tab>('doctors');
  const [search, setSearch]       = useState('');
  const debouncedSearch = useDebounce(search);
  const [orgFilter, setOrgFilter] = useState('');
  const [orgs, setOrgs]           = useState<OrgOption[]>([]);
  useEffect(() => {
    apiFetch<OrgOption[]>('/organizations').then(setOrgs).catch(() => {});
  }, []);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const baseRows = useMemo(
    () =>
      tab === 'doctors'
        ? doctors.map((d) => ({ id: d.id, userId: d.userId ?? d.id, name: d.name, email: d.email, extra: d.specialization ?? '', organizationName: d.organizationName ?? '—', created: d.created ?? '—' }))
        : patients.map((p) => ({ id: p.id, userId: p.userId ?? p.id, name: p.name, email: p.email, extra: p.condition, organizationName: p.organizationName ?? '—', created: (p.lastUpdated ?? '').split('T')[0] })),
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
        key: 'name',
        header: 'Name',
        sortable: true,
        render: (user) => (
          <div className="space-y-1">
            <div className="font-semibold text-text-primary">{user.name}</div>
            <div className="text-xs text-text-muted sm:hidden">{user.email}</div>
          </div>
        ),
      },
      {
        key: 'email',
        header: 'Email',
        sortable: true,
        className: 'hidden sm:table-cell',
        render: (user) => <span className="text-text-secondary">{user.email}</span>,
      },
      {
        key: 'extra',
        header: tab === 'doctors' ? 'Specialization' : 'Condition',
        sortable: true,
        className: 'hidden md:table-cell',
        render: (user) => <span className="text-text-secondary">{user.extra}</span>,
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
        className: 'hidden lg:table-cell',
        render: (user) => <span className="text-text-muted">{user.created}</span>,
      },
      {
        key: 'actions',
        header: 'Actions',
        className: 'text-right',
        render: (user) => (
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => setDeleteConfirm(user.userId)}
              className="text-xs font-medium text-critical transition-colors hover:text-critical/80"
            >
              Delete
            </button>
          </div>
        ),
      },
    ],
    [tab]
  );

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
                setSearch('');
              }}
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
              <select
                value={orgFilter}
                onChange={(e) => setOrgFilter(e.target.value)}
                className="ui-input-base h-10 px-3 text-sm min-w-[140px]"
                aria-label="Filter by organization"
              >
                <option value="">All Orgs</option>
                {orgs.map((o) => <option key={o.id} value={o.name}>{o.name}</option>)}
              </select>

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
