'use client';

import { useState, useMemo, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Table, type Column } from '@/components/ui/Table';
import { getAuditEvents, type AuditEventRow } from '@/lib/api/backend/auditApi';

// Flatten backend shape to what the table expects
interface AuditEvent {
  id: string;
  time: string;
  actor: string;
  action: string;
  level: string;
  detail: string;
}

function toAuditEvent(row: AuditEventRow): AuditEvent {
  return {
    id:     row.id,
    time:   new Date(row.ts).toLocaleString(),
    actor:  row.actorName ?? row.actorEmail ?? row.userId ?? 'System',
    action: row.action,
    level:  'info',
    detail: row.actionDetail ?? '',
  };
}

const LEVEL_CLASS: Record<string, string> = {
  info:     'text-sky-dark bg-sky-pale',
  warning:  'text-warning bg-warning-bg',
  critical: 'text-critical bg-critical-bg',
};

export default function AdminAuditLogsPage() {
  const [logs,         setLogs]         = useState<AuditEvent[]>([]);
  const [isLoading,    setIsLoading]    = useState(true);
  const [fromDate,     setFromDate]     = useState('');
  const [toDate,       setToDate]       = useState('');
  const [userFilter,   setUserFilter]   = useState('');
  const [actionFilter, setActionFilter] = useState('');

  useEffect(() => {
    getAuditEvents({ limit: 500 })
      .then((rows) => setLogs(rows.map(toAuditEvent)))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const allActions = useMemo(() => Array.from(new Set(logs.map((l) => l.action))).sort(), [logs]);

  const filtered = useMemo(() => {
    return logs.filter((log) => {
      const logDate = log.time.split(' ')[0];
      if (fromDate && logDate < fromDate) return false;
      if (toDate   && logDate > toDate)   return false;
      if (userFilter   && !log.actor.toLowerCase().includes(userFilter.toLowerCase())) return false;
      if (actionFilter && log.action !== actionFilter) return false;
      return true;
    });
  }, [logs, fromDate, toDate, userFilter, actionFilter]);

  const auditColumns = useMemo<Column<AuditEvent>[]>(
    () => [
      {
        key: 'time',
        header: 'Time',
        sortable: true,
        render: (log) => <span className="font-mono text-xs text-text-muted whitespace-nowrap">{log.time}</span>,
      },
      {
        key: 'actor',
        header: 'User',
        sortable: true,
        className: 'hidden sm:table-cell',
        render: (log) => <span className="font-medium text-text-primary">{log.actor}</span>,
      },
      {
        key: 'action',
        header: 'Action',
        sortable: true,
        render: (log) => (
          <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${LEVEL_CLASS[log.level]}`}>
            {log.action}
          </span>
        ),
      },
      {
        key: 'detail',
        header: 'Details',
        sortable: true,
        className: 'hidden md:table-cell',
        render: (log) => <span className="text-text-secondary">{log.detail}</span>,
      },
    ],
    []
  );

  const handleExport = () => {
    const header = 'Time,User,Action,Details,Level';
    const rows = filtered.map(
      (l) => `"${l.time}","${l.actor}","${l.action}","${l.detail}","${l.level}"`
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="Audit Logs" fallbackRole="admin">
        <div className="space-y-5 max-w-7xl mx-auto">
          {/* Filters row */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 items-start sm:items-end">
            <div className="flex flex-col gap-1">
              <label htmlFor="al-from" className="text-xs font-semibold text-text-muted">From</label>
              <Input
                id="al-from"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="h-10 px-3"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="al-to" className="text-xs font-semibold text-text-muted">To</label>
              <Input
                id="al-to"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="h-10 px-3"
              />
            </div>
            <div className="flex flex-col gap-1 flex-1 min-w-[160px]">
              <label htmlFor="al-user" className="text-xs font-semibold text-text-muted">User</label>
              <Input
                id="al-user"
                type="text"
                placeholder="Filter by userâ€¦"
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
                className="h-10 px-3"
                fullWidth
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="al-action" className="text-xs font-semibold text-text-muted">Action</label>
              <select
                id="al-action"
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="h-10 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
              >
                <option value="">All Actions</option>
                {allActions.map((a) => <option key={a}>{a}</option>)}
              </select>
            </div>
            {(fromDate || toDate || userFilter || actionFilter) && (
              <Button
                onClick={() => { setFromDate(''); setToDate(''); setUserFilter(''); setActionFilter(''); }}
                variant="ghost"
                size="sm"
                className="self-end"
              >
                Clear
              </Button>
            )}
            <Button onClick={handleExport} variant="secondary" size="sm" className="self-end sm:ml-auto">
              Export CSV
            </Button>
          </div>

          <Card>
            {isLoading ? (
              <div className="py-12 text-center text-text-muted text-sm">Loading audit logsâ€¦</div>
            ) : (
              <>
                <Table
                  data={filtered}
                  columns={auditColumns}
                  caption="Audit logs table showing time, user, action, and details."
                />
                <p className="px-4 pt-3 text-xs text-text-muted border-t border-card-border">
                  {filtered.length} of {logs.length} entries
                </p>
              </>
            )}
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}

