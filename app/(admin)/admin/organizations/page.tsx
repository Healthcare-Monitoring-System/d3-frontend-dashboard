'use client';

import { useState, useEffect, useCallback } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Table, type Column } from '@/components/ui/Table';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/notifications/ToastProvider';
import { apiFetch } from '@/lib/api/backend/http';

interface Org {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  createdAt: string;
}

const COLUMNS: Column<Org>[] = [
  { key: 'name',    header: 'Name',    render: (o) => <span className="font-medium">{o.name}</span> },
  { key: 'address', header: 'Address', render: (o) => o.address ?? <span style={{ color: 'var(--color-text-secondary)' }}>—</span> },
  { key: 'phone',   header: 'Phone',   render: (o) => o.phone   ?? <span style={{ color: 'var(--color-text-secondary)' }}>—</span> },
  {
    key: 'createdAt',
    header: 'Created',
    render: (o) => new Date(o.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }),
  },
];

export default function AdminOrganizationsPage() {
  const toast = useToast();
  const [orgs, setOrgs]               = useState<Org[]>([]);
  const [loading, setLoading]         = useState(true);
  const [showCreate, setShowCreate]   = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Org | null>(null);
  const [isSaving, setIsSaving]       = useState(false);
  const [isDeleting, setIsDeleting]   = useState(false);

  // Create form
  const [name,    setName]    = useState('');
  const [address, setAddress] = useState('');
  const [phone,   setPhone]   = useState('');

  const load = useCallback(async () => {
    try {
      const data = await apiFetch<Org[]>('/organizations');
      setOrgs(data);
    } catch {
      toast.error('Failed to load', 'Could not fetch organizations.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  function resetForm() {
    setName('');
    setAddress('');
    setPhone('');
  }

  async function handleCreate() {
    if (!name.trim()) {
      toast.error('Name required', 'Please enter an organization name.');
      return;
    }
    setIsSaving(true);
    try {
      await apiFetch('/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:    name.trim(),
          address: address.trim() || undefined,
          phone:   phone.trim()   || undefined,
        }),
      });
      toast.success('Organization created', `"${name.trim()}" has been added.`);
      setShowCreate(false);
      resetForm();
      await load();
    } catch (err) {
      toast.error('Create failed', err instanceof Error ? err.message : 'Could not create organization.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await apiFetch(`/organizations/${deleteTarget.id}`, { method: 'DELETE' });
      toast.success('Deleted', `"${deleteTarget.name}" has been removed.`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error('Delete failed', err instanceof Error ? err.message : 'Could not delete organization.');
    } finally {
      setIsDeleting(false);
    }
  }

  const columnsWithActions: Column<Org>[] = [
    ...COLUMNS,
    {
      key: 'actions',
      header: '',
      render: (o) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setDeleteTarget(o)}
          style={{ color: 'var(--color-error, #ef4444)' }}
        >
          Remove
        </Button>
      ),
    },
  ];

  return (
    <RoleLayout allowedRoles={['admin']}>
      <DashboardShell title="Organizations">
        <div className="flex items-center justify-between mb-6">
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
            Manage healthcare organizations on the platform.
          </p>
          <Button onClick={() => { resetForm(); setShowCreate(true); }}>
            + New Organization
          </Button>
        </div>

        <Card>
          <Table<Org>
            columns={columnsWithActions}
            data={orgs}
            loading={loading}
            emptyMessage="No organizations found."
          />
        </Card>

        {/* ── Create modal ── */}
        <Modal
          isOpen={showCreate}
          onClose={() => setShowCreate(false)}
          title="New Organization"
          size="sm"
          footer={
            <div className="flex gap-3 justify-end">
              <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={isSaving}>
                {isSaving ? 'Creating…' : 'Create'}
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-primary)' }}>
                Name <span style={{ color: 'var(--color-error, #ef4444)' }}>*</span>
              </label>
              <Input
                placeholder="e.g. City General Hospital"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-primary)' }}>
                Address
              </label>
              <Input
                placeholder="e.g. 123 Main St, Springfield"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-primary)' }}>
                Phone
              </label>
              <Input
                placeholder="e.g. +1 555 000 1234"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
        </Modal>

        {/* ── Delete confirm modal ── */}
        <Modal
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          title="Remove Organization"
          size="sm"
          footer={
            <div className="flex gap-3 justify-end">
              <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Cancel</Button>
              <Button
                onClick={handleDelete}
                disabled={isDeleting}
                style={{ background: 'var(--color-error, #ef4444)', color: '#fff' }}
              >
                {isDeleting ? 'Removing…' : 'Remove'}
              </Button>
            </div>
          }
        >
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
            Are you sure you want to remove{' '}
            <strong style={{ color: 'var(--color-text-primary)' }}>{deleteTarget?.name}</strong>?
            This cannot be undone.
          </p>
        </Modal>
      </DashboardShell>
    </RoleLayout>
  );
}
