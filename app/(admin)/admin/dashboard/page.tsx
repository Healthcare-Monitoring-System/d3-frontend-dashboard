'use client';

import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { mockPatients, mockDevices } from '@/lib/api/mock/mockData';

const mockDoctors = [
  { id: 'D001', name: 'Dr. Sarah Johnson', specialty: 'Cardiology', patients: 3 },
  { id: 'D002', name: 'Dr. Michael Chen', specialty: 'Neurology', patients: 1 },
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
            {/* Doctors */}
            <Card>
              <h3 className="text-xl font-heading font-semibold text-text-primary mb-4">Doctors</h3>
              <div className="space-y-3">
                {mockDoctors.map((d) => (
                  <div key={d.id} className="flex items-center justify-between py-2 border-b border-card-border last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-linear-to-br from-navy to-sky-dark flex items-center justify-center text-white text-sm font-bold">
                        {d.name.charAt(4)}
                      </div>
                      <div>
                        <p className="font-medium text-text-primary text-sm">{d.name}</p>
                        <p className="text-xs text-text-muted">{d.specialty}</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-text-muted bg-sky-pale px-2 py-1 rounded-full">{d.patients} patients</span>
                  </div>
                ))}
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

          {/* Device health overview */}
          <Card>
            <h3 className="text-xl font-heading font-semibold text-text-primary mb-4">Device Health Overview</h3>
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
