'use client';

import { useMemo } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { VitalsGrid } from '@/components/medical/VitalsGrid';
import { useAuthStore } from '@/lib/stores/authStore';
import { mockPatients, mockDevices, generateVitalReading } from '@/lib/api/mock/mockData';

export default function PatientDashboardPage() {
  const { user } = useAuthStore();

  const patient = useMemo(
    () => mockPatients.find((p) => p.id === user?.id) ?? mockPatients[0],
    [user]
  );

  const myDevices = useMemo(
    () => mockDevices.filter((d) => d.assignedPatient === patient.id),
    [patient]
  );

  const vital = useMemo(() => generateVitalReading(patient.id), [patient.id]);

  const vitalsData = useMemo(() => ({
    pulse_rate: vital.pulse_rate,
    spo2: vital.spo2,
    temperature: vital.temperature,
    motion_data: JSON.stringify(vital.motion_data),
    timestamp: new Date(vital.timestamp).toISOString(),
  }), [vital]);

  return (
    <RoleLayout allowedRole="patient">
      <DashboardShell title="My Dashboard">
        <div className="space-y-6 max-w-5xl mx-auto">
          {/* Patient greeting */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-heading font-bold text-text-primary">
                Hello, {patient.name.split(' ')[0]} 👋
              </h2>
              <p className="text-text-muted mt-1">
                {patient.condition} · Room {patient.roomNumber}
              </p>
            </div>
            <div className="shrink-0">
              <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold ${
                patient.status === 'normal' ? 'bg-normal-bg text-normal' :
                patient.status === 'warning' ? 'bg-warning-bg text-warning' :
                'bg-critical-bg text-critical'
              }`}>
                <span className={`w-2 h-2 rounded-full ${
                  patient.status === 'normal' ? 'bg-normal' :
                  patient.status === 'warning' ? 'bg-warning' : 'bg-critical'
                }`} />
                {patient.status === 'normal' ? 'All Clear' : patient.status === 'warning' ? 'Needs Monitoring' : 'Critical — Contact Doctor'}
              </span>
            </div>
          </div>

          {/* Current vitals */}
          <VitalsGrid vitals={vitalsData} />

          {/* Today's summary */}
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { label: "Today's Avg HR", value: `${Math.floor(vital.pulse_rate * 0.95)} bpm`, icon: '❤️' },
              { label: "Avg SpO2", value: `${vital.spo2}%`, icon: '🫁' },
              { label: "Activity", value: 'Moderate', icon: '🏃' },
            ].map((item) => (
              <Card key={item.label} variant="bordered">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{item.icon}</span>
                  <div>
                    <p className="text-xs text-text-muted">{item.label}</p>
                    <p className="font-bold text-text-primary text-lg">{item.value}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Devices */}
          {myDevices.length > 0 && (
            <div>
              <h3 className="text-lg font-heading font-semibold text-text-primary mb-3">My Devices</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {myDevices.map((device) => (
                  <Card key={device.id} variant="bordered">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-text-primary text-sm">{device.name}</p>
                        <p className="text-xs text-text-muted mt-0.5 capitalize">{device.type.replace('_', ' ')}</p>
                      </div>
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1 ${device.status === 'connected' ? 'bg-normal' : 'bg-text-muted'}`} />
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-xs text-text-muted">
                      <span>🔋 {device.batteryLevel}%</span>
                      <span>·</span>
                      <span className="capitalize">{device.status}</span>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Assigned doctor */}
          <Card>
            <h3 className="text-lg font-heading font-semibold text-text-primary mb-3">My Care Team</h3>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-linear-to-br from-navy to-sky-dark flex items-center justify-center text-white font-bold text-lg shrink-0">
                {patient.assignedDoctorName?.charAt(3) ?? 'D'}
              </div>
              <div>
                <p className="font-semibold text-text-primary">{patient.assignedDoctorName}</p>
                <p className="text-sm text-text-muted">Attending Physician</p>
              </div>
            </div>
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
