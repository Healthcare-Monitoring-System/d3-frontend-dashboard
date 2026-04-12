'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { mockPatients, mockDevices, mockDoctors } from '@/lib/api/mock/mockData';

// Mock 7-day alert activity (counts per day)
const activityData = [
  { day: 'Mon', alerts: 4, logins: 12 },
  { day: 'Tue', alerts: 7, logins: 15 },
  { day: 'Wed', alerts: 2, logins: 10 },
  { day: 'Thu', alerts: 9, logins: 18 },
  { day: 'Fri', alerts: 5, logins: 14 },
  { day: 'Sat', alerts: 1, logins: 6 },
  { day: 'Sun', alerts: 3, logins: 8 },
];

const StatCard = ({ label, value, icon, color }: { label: string; value: number | string; icon: string; color: string }) => (
  <div className="p-5 bg-surface rounded-2xl border border-card-border shadow-sm">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-text-muted font-medium">{label}</p>
        <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
      </div>
      <span className="text-3xl">{icon}</span>
    </div>
  </div>
);

export default function AdminDashboardPage() {
  const connected = mockDevices.filter((d) => d.status === 'connected').length;
  const critical = mockPatients.filter((p) => p.status === 'critical').length;

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="Admin Dashboard">
        <div className="space-y-6 max-w-7xl mx-auto">
          {/* System overview */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Users" value={mockDoctors.length + mockPatients.length} icon="👥" color="text-text-primary" />
            <StatCard label="Devices Online" value={`${connected}/${mockDevices.length}`} icon="📡" color="text-normal" />
            <StatCard label="Critical Alerts" value={critical} icon="🚨" color="text-critical" />
            <StatCard label="System Uptime" value="99.8%" icon="⚡" color="text-normal" />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* 7-Day User Activity Chart */}
            <Card>
              <h3 className="text-xl font-heading font-semibold text-text-primary mb-4">7-Day Activity</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={activityData} barCategoryGap="30%">
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#8FAFC8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#8FAFC8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: 'rgba(255,255,255,0.95)', border: '1px solid #B9D4EE', borderRadius: 12, fontSize: 12 }}
                    cursor={{ fill: 'rgba(185,212,238,0.15)' }}
                  />
                  <Bar dataKey="logins" name="Logins" fill="#B9D4EE" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="alerts" name="Alerts" radius={[4, 4, 0, 0]}>
                    {activityData.map((entry) => (
                      <Cell
                        key={entry.day}
                        fill={entry.alerts >= 7 ? '#EF4444' : entry.alerts >= 4 ? '#F59E0B' : '#3FB950'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="flex gap-4 mt-2">
                <span className="flex items-center gap-1.5 text-xs text-text-muted"><span className="w-3 h-3 rounded-sm bg-sky inline-block" /> Logins</span>
                <span className="flex items-center gap-1.5 text-xs text-normal"><span className="w-3 h-3 rounded-sm bg-normal inline-block" /> Alerts (low)</span>
                <span className="flex items-center gap-1.5 text-xs text-critical"><span className="w-3 h-3 rounded-sm bg-critical inline-block" /> Alerts (high)</span>
              </div>
            </Card>

            {/* Patient status breakdown */}
            <Card>
              <h3 className="text-xl font-heading font-semibold text-text-primary mb-4">Patient Status Breakdown</h3>
              <div className="space-y-3">
                {(['critical', 'warning', 'normal'] as const).map((status) => {
                  const count = mockPatients.filter((p) => p.status === status).length;
                  const pct = Math.round((count / mockPatients.length) * 100);
                  return (
                    <div key={status}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-text-primary capitalize">{status}</span>
                        <span className="text-text-muted">{count} ({pct}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-sky-pale overflow-hidden">
                        <div
                          className={`h-full rounded-full ${status === 'critical' ? 'bg-critical' : status === 'warning' ? 'bg-warning' : 'bg-normal'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Device Health Overview */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-heading font-semibold text-text-primary">Device Health Overview</h3>
              <div className="flex gap-3 text-xs text-text-muted">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-normal inline-block" /> Connected</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-text-muted inline-block" /> Disconnected</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-card-border bg-sky-pale">
                    <th className="px-4 py-3 text-left font-semibold text-text-primary">Device</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden sm:table-cell">Type</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary">Status</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden md:table-cell">Battery</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden lg:table-cell">Patient</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {mockDevices.slice(0, 6).map((d) => (
                    <tr key={d.id} className="hover:bg-sky-pale transition-colors">
                      <td className="px-4 py-3 font-medium text-text-primary text-xs font-mono">{d.id}</td>
                      <td className="px-4 py-3 text-text-muted hidden sm:table-cell capitalize">{d.type.replace('_', ' ')}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${d.status === 'connected' ? 'text-normal' : 'text-text-muted'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${d.status === 'connected' ? 'bg-normal' : 'bg-text-muted'}`} />
                          {d.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className={`text-xs font-semibold ${(d.batteryLevel ?? 0) > 50 ? 'text-normal' : (d.batteryLevel ?? 0) > 20 ? 'text-warning' : 'text-critical'}`}>
                          {d.batteryLevel ?? 0}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-text-muted hidden lg:table-cell text-xs">{d.assignedPatient ?? '—'}</td>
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
