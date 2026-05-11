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
              <div className="py-12 text-center text-text-muted text-sm">Loading pending usersâ€¦</div>
            ) : users.length === 0 ? (
              <div className="py-12 text-center text-text-muted text-sm">
                No pending users â€” all requests have been reviewed.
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

                      {/* Action buttons â€” only show when this row is not in accept flow */}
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
                              <option value="">Select organizationâ€¦</option>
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

