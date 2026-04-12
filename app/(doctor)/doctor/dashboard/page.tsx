'use client';

import { useMemo } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { AlertItem } from '@/components/medical/AlertItem';
import { mockPatients } from '@/lib/api/mock/mockData';
import Link from 'next/link';

const mockAlerts = [
  { id: '1', patientId: 'P001', patientName: 'John Doe', message: 'Heart rate exceeded 130 bpm', severity: 'critical' as const, timestamp: new Date(Date.now() - 5 * 60_000), acknowledged: false },
  { id: '2', patientId: 'P002', patientName: 'Mary Smith', message: 'SpO2 dropped below 94%', severity: 'warning' as const, timestamp: new Date(Date.now() - 18 * 60_000), acknowledged: false },
  { id: '3', patientId: 'P003', patientName: 'Robert Johnson', message: 'Temperature 37.9°C — slightly elevated', severity: 'warning' as const, timestamp: new Date(Date.now() - 42 * 60_000), acknowledged: true },
  { id: '4', patientId: 'P001', patientName: 'John Doe', message: 'Vitals stabilised after intervention', severity: 'info' as const, timestamp: new Date(Date.now() - 90 * 60_000), acknowledged: true },
];

const StatCard = ({ label, value, sub, color }: { label: string; value: number | string; sub?: string; color: string }) => (
  <div className={`p-5 rounded-2xl border bg-surface flex flex-col gap-1 shadow-sm border-card-border`}>
    <span className="text-sm text-text-muted font-medium">{label}</span>
    <span className={`text-3xl font-bold ${color}`}>{value}</span>
    {sub && <span className="text-xs text-text-muted">{sub}</span>}
  </div>
);

export default function DoctorDashboardPage() {
  const critical = useMemo(() => mockPatients.filter((p) => p.status === 'critical'), []);
  const warning = useMemo(() => mockPatients.filter((p) => p.status === 'warning'), []);
  const normal = useMemo(() => mockPatients.filter((p) => p.status === 'normal'), []);

  return (
    <RoleLayout allowedRole="doctor">
      <DashboardShell title="Doctor Dashboard">
        <div className="space-y-6 max-w-7xl mx-auto">
          {/* Summary cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Patients" value={mockPatients.length} sub="under your care" color="text-text-primary" />
            <StatCard label="Critical" value={critical.length} sub="needs attention now" color="text-critical" />
            <StatCard label="Warning" value={warning.length} sub="monitor closely" color="text-warning" />
            <StatCard label="Stable" value={normal.length} sub="all vitals normal" color="text-normal" />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Critical patients */}
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-heading font-semibold text-text-primary">Critical Patients</h3>
                <Link href="/doctor/patients" className="text-sm text-sky-dark hover:text-navy font-medium transition-colors">
                  View all →
                </Link>
              </div>
              <div className="divide-y divide-card-border">
                {critical.length === 0 ? (
                  <p className="py-4 text-center text-text-muted text-sm">No critical patients</p>
                ) : (
                  critical.map((p) => (
                    <Link key={p.id} href={`/doctor/patients/${p.id}`} className="flex items-center justify-between py-3 hover:bg-sky-pale rounded-lg px-2 -mx-2 transition-colors">
                      <div>
                        <p className="font-semibold text-text-primary">{p.name}</p>
                        <p className="text-xs text-text-muted">{p.condition} · Room {p.roomNumber}</p>
                      </div>
                      <StatusBadge status={p.status} />
                    </Link>
                  ))
                )}
              </div>
            </Card>

            {/* Recent alerts */}
            <Card>
              <h3 className="text-xl font-heading font-semibold text-text-primary mb-4">Recent Alerts</h3>
              <div className="space-y-2">
                {mockAlerts.slice(0, 4).map((alert) => (
                  <AlertItem
                    key={alert.id}
                    patientName={alert.patientName}
                    message={alert.message}
                    severity={alert.severity}
                    timestamp={alert.timestamp}
                    acknowledged={alert.acknowledged}
                    onAcknowledge={() => {}}
                  />
                ))}
              </div>
            </Card>
          </div>

          {/* All patients quick-view */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-heading font-semibold text-text-primary">All Patients</h3>
              <Link href="/doctor/patients" className="text-sm text-sky-dark hover:text-navy font-medium transition-colors">
                Manage →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-card-border">
                    <th className="pb-2 text-left font-semibold text-text-primary">Name</th>
                    <th className="pb-2 text-left font-semibold text-text-primary hidden md:table-cell">Condition</th>
                    <th className="pb-2 text-left font-semibold text-text-primary hidden lg:table-cell">Room</th>
                    <th className="pb-2 text-left font-semibold text-text-primary">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {mockPatients.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-sky-pale transition-colors cursor-pointer"
                      onClick={() => { window.location.href = `/doctor/patients/${p.id}`; }}
                    >
                      <td className="py-3 font-medium text-text-primary">{p.name}</td>
                      <td className="py-3 text-text-muted hidden md:table-cell">{p.condition}</td>
                      <td className="py-3 text-text-muted hidden lg:table-cell">{p.roomNumber}</td>
                      <td className="py-3"><StatusBadge status={p.status} /></td>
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
