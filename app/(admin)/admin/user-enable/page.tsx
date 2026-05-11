'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/notifications/ToastProvider';
import { apiFetch } from '@/lib/api/backend/http';

interface PendingUser {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  keycloakSub: string | null;
  createdAt: string;
}

interface Organization {
  id: string;
  name: string;
}

const ROLE_OPTIONS = [
  { value: 'doctor',  label: 'Doctor' },
  { value: 'patient', label: 'Patient' },
  { value: 'admin',   label: 'Admin' },
  { value: 'h_admin', label: 'Hospital Admin' },
] as const;

type ApproveRole = typeof ROLE_OPTIONS[number]['value'];

interface AcceptState {
  userId: string;
  role: ApproveRole;
  orgId: string;
}

async function fetchPendingUsers(): Promise<PendingUser[]> {
  return apiFetch<PendingUser[]>('/admin/users/pending');
}

async function fetchOrganizations(): Promise<Organization[]> {
  return apiFetch<Organization[]>('/organizations');
}

async function approveUser(userId: string, role: ApproveRole, organizationId: string): Promise<void> {
  await apiFetch(`/admin/users/${userId}/approve`, {
    method: 'POST',
    body: JSON.stringify({ role, organizationId }),
  });
}

async function deleteUser(userId: string): Promise<void> {
  await apiFetch(`/admin/users/${userId}`, { method: 'DELETE' });
}

export default function UserEnablePage() {
  const toast = useToast();
  const [users, setUsers]         = useState<PendingUser[]>([]);
  const [orgs, setOrgs]           = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId]       = useState<string | null>(null);
  const [acceptState, setAcceptState] = useState<AcceptState | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const load = async () => {
    setIsLoading(true);
    try {
      const [usersData, orgsData] = await Promise.all([fetchPendingUsers(), fetchOrganizations()]);
      setUsers(usersData);
      setOrgs(orgsData);
    } catch {
      toast.error('Load failed', 'Could not fetch pending users.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleStartAccept = (userId: string) => {
    setAcceptState({ userId, role: 'doctor', orgId: orgs[0]?.id ?? '' });
    setConfirmDeleteId(null);
  };

  const handleAcceptConfirm = async () => {
    if (!acceptState) return;
    const { userId, role, orgId } = acceptState;
    if (!orgId) { toast.error('Validation', 'Please select an organization.'); return; }
    setBusyId(userId);
    try {
      await approveUser(userId, role, orgId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      setAcceptState(null);
      toast.success('User approved', `User has been assigned the role of ${role}.`);
    } catch {
      toast.error('Approval failed', 'Could not approve the user. Please try again.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectConfirm = async (userId: string) => {
    setBusyId(userId);
    try {
      await deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      setConfirmDeleteId(null);
      toast.success('User rejected', 'User has been removed from the system.');
    } catch {
      toast.error('Rejection failed', 'Could not remove the user. Please try again.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="User Approval" fallbackRole="admin">
        <div className="space-y-5 max-w-4xl mx-auto">
          <div className="flex items-center justify-between">
            <p className="text-text-muted text-sm">
              New users waiting for role assignment and organization approval.
            </p>
            <Button variant="secondary" size="sm" onClick={load}>Refresh</Button>
          </div>

          <Card>
            {isLoading ? (
              <div className="py-12 text-center text-text-muted text-sm">Loading pending users…</div>
            ) : users.length === 0 ? (
              <div className="py-12 text-center text-text-muted text-sm">
                No pending users — all requests have been reviewed.
              </div>
            ) : (
              <div className="divide-y divide-card-border">
                {users.map((user) => (
                  <div key={user.id} className="p-4 space-y-3">
                    {/* User info row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-text-primary">{user.name}</p>
                        <p className="text-sm text-text-muted">{user.email}</p>
                        <p className="text-xs text-text-muted mt-0.5">
                          Registered {new Date(user.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      {/* Action buttons — only show when this row is not in accept flow */}
                      {acceptState?.userId !== user.id && confirmDeleteId !== user.id && (
                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => handleStartAccept(user.id)}
                            disabled={!!busyId}
                          >
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => { setConfirmDeleteId(user.id); setAcceptState(null); }}
                            disabled={!!busyId}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>

                    {/* Accept flow: org + role dropdowns */}
                    {acceptState?.userId === user.id && (
                      <div className="rounded-xl border border-card-border bg-surface-muted/40 p-4 space-y-4">
                        <p className="text-sm font-medium text-text-primary">Assign role and organization</p>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="block text-xs font-medium text-text-muted mb-1">Role</label>
                            <select
                              className="w-full rounded-lg border border-card-border bg-surface px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-sky-500"
                              value={acceptState.role}
                              onChange={(e) =>
                                setAcceptState((s) => s ? { ...s, role: e.target.value as ApproveRole } : s)
                              }
                            >
                              {ROLE_OPTIONS.map((r) => (
                                <option key={r.value} value={r.value}>{r.label}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-text-muted mb-1">Organization</label>
                            <select
                              className="w-full rounded-lg border border-card-border bg-surface px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-sky-500"
                              value={acceptState.orgId}
                              onChange={(e) =>
                                setAcceptState((s) => s ? { ...s, orgId: e.target.value } : s)
                              }
                            >
                              <option value="">Select organization…</option>
                              {orgs.map((o) => (
                                <option key={o.id} value={o.id}>{o.name}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="primary"
                            isLoading={busyId === user.id}
                            onClick={handleAcceptConfirm}
                          >
                            Confirm Approval
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setAcceptState(null)}
                            disabled={busyId === user.id}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Reject confirmation */}
                    {confirmDeleteId === user.id && (
                      <div className="rounded-xl border border-critical/30 bg-critical-bg/40 p-4 space-y-3">
                        <p className="text-sm font-medium text-critical">
                          Are you sure you want to reject and delete this user? This cannot be undone.
                        </p>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="danger"
                            isLoading={busyId === user.id}
                            onClick={() => handleRejectConfirm(user.id)}
                          >
                            Yes, Delete User
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setConfirmDeleteId(null)}
                            disabled={busyId === user.id}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}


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
