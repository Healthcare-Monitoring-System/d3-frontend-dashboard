'use client';

import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';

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

export default function AdminAuditLogsPage() {
  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="Audit Logs">
        <div className="space-y-5 max-w-7xl mx-auto">
          {/* Filters row */}
          <div className="flex flex-wrap gap-3">
            <input
              type="date"
              className="h-10 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
              placeholder="From"
            />
            <input
              type="date"
              className="h-10 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
              placeholder="To"
            />
            <input
              type="text"
              placeholder="Filter by user…"
              className="h-10 px-3 rounded-xl border border-card-border bg-surface text-text-primary placeholder:text-text-muted text-sm focus:outline-none focus:ring-2 focus:ring-sky"
            />
            <select className="h-10 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky">
              <option value="">All Actions</option>
              <option>View Patient</option>
              <option>Create User</option>
              <option>Delete User</option>
              <option>Assign Device</option>
              <option>Update Threshold</option>
            </select>
            <button className="h-10 px-4 rounded-xl border border-card-border bg-surface text-text-primary text-sm font-medium hover:bg-sky-pale transition-colors">
              Export Logs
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
                  {mockLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-sky-pale transition-colors">
                      <td className="px-4 py-3 text-text-muted text-xs font-mono whitespace-nowrap">{log.time}</td>
                      <td className="px-4 py-3 font-medium text-text-primary hidden sm:table-cell">{log.user}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${levelColor[log.level]}`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-text-muted hidden md:table-cell">{log.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
