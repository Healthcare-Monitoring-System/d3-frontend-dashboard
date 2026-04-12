'use client';

import { useState, useMemo } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';

const ALL_LOGS = [
  { id: 1, time: '2026-04-11 14:32', user: 'Admin User',          action: 'Delete User',        detail: 'Removed inactive patient P005',                level: 'warning'  },
  { id: 2, time: '2026-04-11 13:15', user: 'Dr. Sarah Johnson',   action: 'View Patient',        detail: 'Accessed John Doe (P001) monitoring page',     level: 'info'     },
  { id: 3, time: '2026-04-11 12:00', user: 'Admin User',          action: 'Assign Device',       detail: 'DEV007 assigned to Emily Davis (P004)',         level: 'info'     },
  { id: 4, time: '2026-04-11 10:45', user: 'Dr. Michael Chen',    action: 'Generate Report',     detail: 'Weekly report for Robert Johnson (P003)',       level: 'info'     },
  { id: 5, time: '2026-04-10 16:20', user: 'Admin User',          action: 'Create User',         detail: 'New doctor account: Dr. Michael Chen',         level: 'info'     },
  { id: 6, time: '2026-04-10 09:10', user: 'Admin User',          action: 'Update Threshold',    detail: 'HR critical threshold changed to 130 bpm',     level: 'warning'  },
  { id: 7, time: '2026-04-09 11:30', user: 'Dr. Sarah Johnson',   action: 'Update Patient',      detail: 'Updated notes for John Doe (P001)',             level: 'info'     },
  { id: 8, time: '2026-04-09 08:55', user: 'patient@test.com',    action: 'Login',               detail: 'Patient Mary Smith logged in',                  level: 'info'     },
  { id: 9, time: '2026-04-08 17:00', user: 'Admin User',          action: 'Delete User',         detail: 'Removed test account',                          level: 'warning'  },
  { id: 10, time: '2026-04-08 14:10', user: 'Dr. Michael Chen',   action: 'View Patient',        detail: 'Accessed Robert Johnson (P003) history page',   level: 'info'     },
  { id: 11, time: '2026-04-07 16:45', user: 'Admin User',         action: 'Assign Device',       detail: 'DEV005 assigned to Mary Smith (P002)',          level: 'info'     },
  { id: 12, time: '2026-04-07 10:00', user: 'Dr. Sarah Johnson',  action: 'Generate Report',     detail: 'Monthly summary for Mary Smith (P002)',         level: 'info'     },
];

const ALL_ACTIONS = Array.from(new Set(ALL_LOGS.map((l) => l.action)));

const LEVEL_CLASS: Record<string, string> = {
  info:     'text-sky-dark bg-sky-pale',
  warning:  'text-warning bg-warning-bg',
  critical: 'text-critical bg-critical-bg',
};

export default function AdminAuditLogsPage() {
  const [fromDate,     setFromDate]     = useState('');
  const [toDate,       setToDate]       = useState('');
  const [userFilter,   setUserFilter]   = useState('');
  const [actionFilter, setActionFilter] = useState('');

  const filtered = useMemo(() => {
    return ALL_LOGS.filter((log) => {
      const logDate = log.time.split(' ')[0]; // 'YYYY-MM-DD'
      if (fromDate && logDate < fromDate) return false;
      if (toDate   && logDate > toDate)   return false;
      if (userFilter   && !log.user.toLowerCase().includes(userFilter.toLowerCase())) return false;
      if (actionFilter && log.action !== actionFilter) return false;
      return true;
    });
  }, [fromDate, toDate, userFilter, actionFilter]);

  const handleExport = () => {
    const header = 'Time,User,Action,Details,Level';
    const rows = filtered.map(
      (l) => `"${l.time}","${l.user}","${l.action}","${l.detail}","${l.level}"`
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
      <DashboardShell title="Audit Logs">
        <div className="space-y-5 max-w-7xl mx-auto">
          {/* Filters row */}
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex flex-col gap-1">
              <label htmlFor="al-from" className="text-xs font-semibold text-text-muted">From</label>
              <input
                id="al-from"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="h-10 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="al-to" className="text-xs font-semibold text-text-muted">To</label>
              <input
                id="al-to"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="h-10 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
              />
            </div>
            <div className="flex flex-col gap-1 flex-1 min-w-[160px]">
              <label htmlFor="al-user" className="text-xs font-semibold text-text-muted">User</label>
              <input
                id="al-user"
                type="text"
                placeholder="Filter by user…"
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
                className="h-10 px-3 rounded-xl border border-card-border bg-surface text-text-primary placeholder:text-text-muted text-sm focus:outline-none focus:ring-2 focus:ring-sky"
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
                {ALL_ACTIONS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </div>
            {(fromDate || toDate || userFilter || actionFilter) && (
              <button
                onClick={() => { setFromDate(''); setToDate(''); setUserFilter(''); setActionFilter(''); }}
                className="h-10 px-3 text-xs text-text-muted hover:text-critical transition-colors self-end"
              >
                Clear
              </button>
            )}
            <button
              onClick={handleExport}
              className="h-10 px-4 ml-auto rounded-xl border border-card-border bg-surface text-text-primary text-sm font-medium hover:bg-sky-pale transition-colors self-end"
            >
              Export CSV
            </button>
          </div>

          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-card-border bg-sky-pale">
                    <th className="px-4 py-3 text-left font-semibold text-text-primary">Time</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden sm:table-cell">User</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary">Action</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden md:table-cell">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-10 text-center text-text-muted text-sm">
                        No logs match the current filters
                      </td>
                    </tr>
                  ) : (
                    filtered.map((log) => (
                      <tr key={log.id} className="hover:bg-sky-pale transition-colors">
                        <td className="px-4 py-3 text-text-muted text-xs font-mono whitespace-nowrap">{log.time}</td>
                        <td className="px-4 py-3 font-medium text-text-primary hidden sm:table-cell">{log.user}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${LEVEL_CLASS[log.level]}`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-text-muted hidden md:table-cell">{log.detail}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <p className="px-4 pt-3 text-xs text-text-muted border-t border-card-border">
              {filtered.length} of {ALL_LOGS.length} entries
            </p>
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}


const mockLogs = [
  { id: 1, time: '2026-04-11 14:32', user: 'Admin User', action: 'Delete User', detail: 'Removed inactive patient P005', level: 'warning' },
  { id: 2, time: '2026-04-11 13:15', user: 'Dr. Sarah Johnson', action: 'View Patient', detail: 'Accessed John Doe (P001) monitoring page', level: 'info' },
  { id: 3, time: '2026-04-11 12:00', user: 'Admin User', action: 'Assign Device', detail: 'DEV007 assigned to Emily Davis (P004)', level: 'info' },
  { id: 4, time: '2026-04-11 10:45', user: 'Dr. Michael Chen', action: 'Generate Report', detail: 'Weekly report for Robert Johnson (P003)', level: 'info' },
  { id: 5, time: '2026-04-10 16:20', user: 'Admin User', action: 'Create User', detail: 'New doctor account created: Dr. Michael Chen', level: 'info' },
  { id: 6, time: '2026-04-10 09:10', user: 'Admin User', action: 'Update Threshold', detail: 'HR critical threshold changed to 130 bpm', level: 'warning' },
];

const levelColor: Record<string, string> = {
  info: 'text-sky-dark bg-sky-pale',
  warning: 'text-warning bg-warning-bg',
  critical: 'text-critical bg-critical-bg',
};

