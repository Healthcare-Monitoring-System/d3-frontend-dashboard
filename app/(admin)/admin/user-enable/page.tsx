'use client';

import { useState, useEffect, useMemo } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Table, type Column } from '@/components/ui/Table';
import { useToast } from '@/components/notifications/ToastProvider';
import { apiFetch } from '@/lib/api/backend/http';

type ReqStatus = 'all' | 'pending' | 'approved' | 'rejected';

interface AssignReq {
  id: string;
  userId: string;
  orgId: string;
  orgName: string;
  userName: string;
  userEmail: string | null;
  role: string;
  status: 'pending' | 'approved' | 'rejected';
  notes: string | null;
  createdAt: string;
  decidedAt: string | null;
}

async function fetchAssignReqs(): Promise<AssignReq[]> {
  return apiFetch<AssignReq[]>('/assign-req');
}

async function updateAssignReqStatus(id: string, status: 'pending' | 'approved' | 'rejected'): Promise<void> {
  await apiFetch(`/assign-req/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

const STATUS_COLORS: Record<string, string> = {
  pending:  'bg-warning-bg text-warning',
  approved: 'bg-normal-bg text-normal',
  rejected: 'bg-critical-bg text-critical',
};

export default function UserEnablePage() {
  const toast = useToast();
  const [reqs, setReqs] = useState<AssignReq[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ReqStatus>('all');
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadReqs = async () => {
    setIsLoading(true);
    try {
      const data = await fetchAssignReqs();
      setReqs(data);
    } catch {
      toast.error('Load failed', 'Could not fetch assignment requests.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadReqs(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(
    () => statusFilter === 'all' ? reqs : reqs.filter((r) => r.status === statusFilter),
    [reqs, statusFilter]
  );

  const counts = useMemo(() => ({
    all:      reqs.length,
    pending:  reqs.filter((r) => r.status === 'pending').length,
    approved: reqs.filter((r) => r.status === 'approved').length,
    rejected: reqs.filter((r) => r.status === 'rejected').length,
  }), [reqs]);

  const handleStatus = async (id: string, status: 'pending' | 'approved' | 'rejected') => {
    setSavingId(id);
    try {
      await updateAssignReqStatus(id, status);
      setReqs((prev) => prev.map((r) => r.id === id ? { ...r, status, decidedAt: new Date().toISOString() } : r));
      toast.success('Status updated', `Request marked as ${status}.`);
    } catch {
      toast.error('Update failed', 'Could not update request status.');
    } finally {
      setSavingId(null);
    }
  };

  const columns = useMemo<Column<AssignReq>[]>(() => [
    {
      key: 'userName',
      header: 'User',
      sortable: true,
      render: (r) => (
        <div>
          <div className="font-semibold text-text-primary">{r.userName}</div>
          <div className="text-xs text-text-muted">{r.userEmail ?? '—'}</div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      render: (r) => <span className="capitalize text-text-secondary">{r.role}</span>,
    },
    {
      key: 'orgName',
      header: 'Organization',
      sortable: true,
      className: 'hidden md:table-cell',
      render: (r) => <span className="text-text-secondary">{r.orgName}</span>,
    },
    {
      key: 'notes',
      header: 'Notes',
      className: 'hidden lg:table-cell',
      render: (r) => <span className="text-sm text-text-muted">{r.notes ?? '—'}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (r) => (
        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_COLORS[r.status] ?? ''}`}>
          {r.status}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Requested',
      sortable: true,
      className: 'hidden sm:table-cell',
      render: (r) => (
        <span className="text-xs text-text-muted">{new Date(r.createdAt).toLocaleDateString()}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1.5">
          {r.status !== 'approved' && (
            <Button
              size="sm"
              variant="primary"
              isLoading={savingId === r.id}
              onClick={() => handleStatus(r.id, 'approved')}
            >
              Approve
            </Button>
          )}
          {r.status !== 'pending' && (
            <Button
              size="sm"
              variant="secondary"
              isLoading={savingId === r.id}
              onClick={() => handleStatus(r.id, 'pending')}
            >
              Pending
            </Button>
          )}
          {r.status !== 'rejected' && (
            <Button
              size="sm"
              variant="danger"
              isLoading={savingId === r.id}
              onClick={() => handleStatus(r.id, 'rejected')}
            >
              Reject
            </Button>
          )}
        </div>
      ),
    },
  ], [savingId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="User Enable" fallbackRole="admin">
        <div className="space-y-5 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <p className="text-text-muted text-sm">Review and manage user assignment requests.</p>
            </div>
            <div className="flex items-center gap-2">
              <SegmentedControl<ReqStatus>
                ariaLabel="Request status filter"
                size="sm"
                value={statusFilter}
                onChange={setStatusFilter}
                options={[
                  { value: 'all',      label: <>All <span className="opacity-70">({counts.all})</span></> },
                  { value: 'pending',  label: <>Pending <span className="opacity-70">({counts.pending})</span></> },
                  { value: 'approved', label: <>Approved <span className="opacity-70">({counts.approved})</span></> },
                  { value: 'rejected', label: <>Rejected <span className="opacity-70">({counts.rejected})</span></> },
                ]}
              />
              <Button variant="secondary" size="sm" onClick={loadReqs}>Refresh</Button>
            </div>
          </div>

          <Card>
            {isLoading ? (
              <div className="py-10 text-center text-text-muted text-sm">Loading requests…</div>
            ) : filtered.length === 0 ? (
              <div className="py-10 text-center text-text-muted text-sm">No requests found for this filter.</div>
            ) : (
              <Table
                data={filtered}
                columns={columns}
                caption="Assignment requests table showing user, role, organization, notes, status, and actions."
              />
            )}
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
