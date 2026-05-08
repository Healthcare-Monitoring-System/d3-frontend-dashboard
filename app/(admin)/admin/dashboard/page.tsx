 'use client';

import { useEffect, useState } from 'react';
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
import { StatCard } from '@/components/ui/StatCard';

import { usePatientStore } from '@/lib/stores/patientStore';
import { useDeviceStore } from '@/lib/stores/deviceStore';
import { useDoctorStore } from '@/lib/stores/doctorStore';
import { useAuthStore } from '@/lib/stores/authStore';

import { getInitials } from '@/lib/utils/getInitials';
import { apiClient } from '@/lib/api/client';

export default function AdminDashboardPage() {
  const { patients, fetchPatients } = usePatientStore();
  const { devices, fetchDevices } = useDeviceStore();
  const { doctors, fetchDoctors } = useDoctorStore();

  const { user } = useAuthStore();

  const [activityData, setActivityData] = useState<
    { day: string; alerts: number }[]
  >([]);

  useEffect(() => {
    fetchPatients();
    fetchDevices();
    fetchDoctors();
  }, [fetchPatients, fetchDevices, fetchDoctors]);

  useEffect(() => {
    apiClient
      .getAlerts()
      .then((alerts) => {
        const since = new Date();
        since.setDate(since.getDate() - 6);
        since.setHours(0, 0, 0, 0);

        const days: { label: string; iso: string }[] = Array.from(
          { length: 7 },
          (_, i) => {
            const d = new Date(since);
            d.setDate(d.getDate() + i);

            return {
              label: d.toLocaleDateString('en-US', {
                weekday: 'short',
              }),
              iso: d.toISOString().slice(0, 10),
            };
          }
        );

        const counts: Record<string, number> = {};

        for (const { iso } of days) {
          counts[iso] = 0;
        }

        for (const alert of alerts) {
          const day = new Date(alert.timestamp)
            .toISOString()
            .slice(0, 10);

          if (day in counts) {
            counts[day]++;
          }
        }

        setActivityData(
          days.map(({ label, iso }) => ({
            day: label,
            alerts: counts[iso],
          }))
        );
      })
      .catch(() => {});
  }, []);

  const connected = devices.filter(
    (d) => d.status === 'connected'
  ).length;

  const disconnected = devices.length - connected;

  const critical = patients.filter(
    (p) => p.status === 'critical'
  ).length;

  const totalUsers = doctors.length + patients.length;

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell
        title="Admin Dashboard"
        fallbackRole="admin"
      >
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-text-primary">
              Welcome back, {user?.name || 'Admin'}
            </h1>

            <p className="text-text-muted mt-1">
              System overview and healthcare monitoring analytics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            <StatCard
              label="Total Users"
              value={totalUsers}
            />

            <StatCard
              label="Connected Devices"
              value={connected}
            />

            <StatCard
              label="Disconnected Devices"
              value={disconnected}
            />

            <StatCard
              label="Critical Patients"
              value={critical}
            />
          </div>

          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">
              Weekly Alert Activity
            </h2>

            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <XAxis dataKey="day" />

                  <YAxis />

                  <Tooltip />

                  <Bar dataKey="alerts" radius={[8, 8, 0, 0]}>
                    {activityData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          entry.alerts > 5
                            ? '#ef4444'
                            : '#3b82f6'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">
                Doctors
              </h2>

              <div className="space-y-4">
                {doctors.map((doctor) => (
                  <div
                    key={doctor.id}
                    className="flex items-center gap-4"
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-semibold">
                      {getInitials(doctor.name)}
                    </div>

                    <div>
                      <p className="font-medium">
                        {doctor.name}
                      </p>

                      <p className="text-sm text-text-muted">
                        {doctor.specialization}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">
                Recent Patients
              </h2>

              <div className="space-y-4">
                {patients.slice(0, 5).map((patient) => (
                  <div
                    key={patient.id}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium">
                        {patient.name}
                      </p>

                      <p className="text-sm text-text-muted">
                        {patient.condition}
                      </p>
                    </div>

                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        patient.status === 'critical'
                          ? 'bg-red-100 text-red-700'
                          : patient.status === 'warning'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {patient.status}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
