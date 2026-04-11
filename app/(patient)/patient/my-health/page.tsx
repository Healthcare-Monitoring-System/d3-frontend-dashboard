'use client';

import { useMemo } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { VitalsGrid } from '@/components/medical/VitalsGrid';
import { useAuthStore } from '@/lib/stores/authStore';
import { mockPatients, generateVitalReading } from '@/lib/api/mock/mockData';

export default function PatientMyHealthPage() {
  const { user } = useAuthStore();
  const patient = useMemo(
    () => mockPatients.find((p) => p.id === user?.id) ?? mockPatients[0],
    [user]
  );

  const vital = useMemo(() => generateVitalReading(patient.id), [patient.id]);
  const vitalsData = useMemo(() => ({
    pulse_rate: vital.pulse_rate,
    spo2: vital.spo2,
    temperature: vital.temperature,
    motion_data: JSON.stringify(vital.motion_data),
    timestamp: new Date(vital.timestamp).toISOString(),
  }), [vital]);

  const mockHistory = [
    { date: '2026-04-10', avgHR: 78, avgSpO2: 97, avgTemp: 36.8, alerts: 0 },
    { date: '2026-04-09', avgHR: 82, avgSpO2: 96, avgTemp: 37.0, alerts: 1 },
    { date: '2026-04-08', avgHR: 75, avgSpO2: 98, avgTemp: 36.6, alerts: 0 },
    { date: '2026-04-07', avgHR: 91, avgSpO2: 94, avgTemp: 37.4, alerts: 2 },
  ];

  return (
    <RoleLayout allowedRole="patient">
      <DashboardShell title="My Health">
        <div className="space-y-6 max-w-5xl mx-auto">
          <div>
            <h2 className="text-2xl font-heading font-bold text-text-primary">Current Vitals</h2>
            <p className="text-text-muted text-sm mt-1">Last updated just now</p>
          </div>

          <VitalsGrid vitals={vitalsData} />

          {/* Historical table */}
          <Card>
            <h3 className="text-xl font-heading font-semibold text-text-primary mb-4">Health History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-card-border bg-sky-pale">
                    <th className="px-4 py-3 text-left font-semibold text-text-primary">Date</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary">Avg HR</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary">Avg SpO2</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary">Avg Temp</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary">Alerts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {mockHistory.map((row) => (
                    <tr key={row.date} className="hover:bg-sky-pale transition-colors">
                      <td className="px-4 py-3 text-text-primary font-medium">{row.date}</td>
                      <td className="px-4 py-3 text-text-muted">{row.avgHR} bpm</td>
                      <td className="px-4 py-3 text-text-muted">{row.avgSpO2}%</td>
                      <td className="px-4 py-3 text-text-muted">{row.avgTemp}°C</td>
                      <td className="px-4 py-3">
                        {row.alerts > 0 ? (
                          <span className="px-2 py-0.5 rounded-full bg-warning-bg text-warning text-xs font-semibold">{row.alerts}</span>
                        ) : (
                          <span className="text-normal text-xs font-medium">None</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Condition info */}
          <Card variant="bordered">
            <h3 className="text-lg font-heading font-semibold text-text-primary mb-2">My Condition</h3>
            <p className="text-text-muted">{patient.condition}</p>
            <p className="text-sm text-text-muted mt-2">Admitted: {patient.admissionDate}</p>
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
