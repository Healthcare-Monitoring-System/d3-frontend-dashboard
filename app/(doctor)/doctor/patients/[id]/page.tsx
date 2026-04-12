'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { VitalsGrid } from '@/components/medical/VitalsGrid';
import type { VitalData } from '@/components/medical/VitalsGrid';
import { SparkLine } from '@/components/charts/SparkLine';
import { DeviceStatusCard } from '@/components/medical/DeviceStatusCard';
import { AlertItem } from '@/components/medical/AlertItem';
import {
  mockPatients,
  mockDevices,
  generateVitalReading,
  generateHistoricalData,
} from '@/lib/api/mock/mockData';
import { getInitials } from '@/lib/utils/getInitials';

const patientAlerts = [
  {
    id: 'a1',
    message: 'Heart rate exceeded 130 bpm',
    severity: 'critical' as const,
    timestamp: new Date(Date.now() - 5 * 60_000),
    acknowledged: false,
  },
  {
    id: 'a2',
    message: 'SpO2 dropped below 94%',
    severity: 'warning' as const,
    timestamp: new Date(Date.now() - 32 * 60_000),
    acknowledged: false,
  },
  {
    id: 'a3',
    message: 'Temperature elevated to 37.9 °C',
    severity: 'warning' as const,
    timestamp: new Date(Date.now() - 90 * 60_000),
    acknowledged: true,
  },
  {
    id: 'a4',
    message: 'Vitals stabilised after intervention',
    severity: 'info' as const,
    timestamp: new Date(Date.now() - 2 * 60 * 60_000),
    acknowledged: true,
  },
];

function toVitalData(raw: ReturnType<typeof generateVitalReading>): VitalData {
  return {
    pulse_rate: raw.pulse_rate,
    spo2: raw.spo2,
    temperature: raw.temperature,
    motion_data: JSON.stringify(raw.motion_data),
    timestamp: new Date(raw.timestamp).toISOString(),
  };
}

export default function PatientOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const patient = mockPatients.find((p) => p.id === id);
  const devices = mockDevices.filter((d) => d.assignedPatient === id);

  const [vitals, setVitals] = useState<VitalData>(
    () => toVitalData(generateVitalReading(id))
  );

  // Sparkline state initialised from 24-hr history, then appended live every 2 s
  const SPARK_MAX = 50;
  const [hrSparkData,   setHrSpark]   = useState<number[]>(() =>
    generateHistoricalData(id, 24).filter((_, i) => i % 4 === 0).map((d) => d.pulse_rate)
  );
  const [spo2SparkData, setSpo2Spark] = useState<number[]>(() =>
    generateHistoricalData(id, 24).filter((_, i) => i % 4 === 0).map((d) => d.spo2)
  );
  const [tempSparkData, setTempSpark] = useState<number[]>(() =>
    generateHistoricalData(id, 24).filter((_, i) => i % 4 === 0).map((d) => d.temperature)
  );

  // Simulated real-time vitals + sparkline update every 2 s (mock Socket.IO)
  useEffect(() => {
    const interval = setInterval(() => {
      const raw = generateVitalReading(id);
      setVitals(toVitalData(raw));
      setHrSpark((prev)   => [...prev.slice(-(SPARK_MAX - 1)), raw.pulse_rate]);
      setSpo2Spark((prev) => [...prev.slice(-(SPARK_MAX - 1)), raw.spo2]);
      setTempSpark((prev) => [...prev.slice(-(SPARK_MAX - 1)), raw.temperature]);
    }, 2000);
    return () => clearInterval(interval);
  }, [id]);

  if (!patient) {
    return (
      <RoleLayout allowedRole="doctor">
        <DashboardShell title="Patient Not Found">
          <div className="text-center py-20">
            <svg
              className="w-14 h-14 text-text-muted mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
              />
            </svg>
            <p className="text-text-muted text-lg mb-5">
              Patient <span className="font-mono font-medium">{id}</span> was
              not found.
            </p>
            <Link href="/doctor/patients">
              <Button variant="secondary">Back to Patients</Button>
            </Link>
          </div>
        </DashboardShell>
      </RoleLayout>
    );
  }

  return (
    <RoleLayout allowedRole="doctor">
      <DashboardShell title={patient.name}>
        <div className="space-y-5 max-w-7xl mx-auto">
          {/* Back navigation */}
          <Link
            href="/doctor/patients"
            className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text-primary transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Patients
          </Link>

          {/* Patient Header Card */}
          <Card variant="elevated" padding="lg">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              {/* Avatar */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-navy to-sky-dark flex items-center justify-center text-white text-xl font-bold font-heading flex-shrink-0 shadow-md">
                {getInitials(patient.name)}
              </div>

              {/* Patient metadata */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h1 className="text-2xl font-heading font-bold text-text-primary">
                    {patient.name}
                  </h1>
                  <StatusBadge status={patient.status} />
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-pale text-navy border border-sky">
                    {patient.condition}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-text-muted">
                  <span>
                    ID:{' '}
                    <span className="font-mono font-medium text-text-primary">
                      {patient.id}
                    </span>
                  </span>
                  <span>
                    Age:{' '}
                    <span className="font-medium text-text-primary">
                      {patient.age}
                    </span>
                  </span>
                  <span>
                    Gender:{' '}
                    <span className="font-medium text-text-primary capitalize">
                      {patient.gender}
                    </span>
                  </span>
                  <span>
                    Room:{' '}
                    <span className="font-medium text-text-primary">
                      {patient.roomNumber}
                    </span>
                  </span>
                  <span>
                    Doctor:{' '}
                    <span className="font-medium text-text-primary">
                      {patient.assignedDoctorName}
                    </span>
                  </span>
                  <span>
                    Admitted:{' '}
                    <span className="font-medium text-text-primary">
                      {patient.admissionDate}
                    </span>
                  </span>
                </div>
              </div>

              {/* CTA buttons */}
              <div className="flex gap-2 flex-shrink-0 flex-wrap">
                <Link href={`/doctor/patients/${id}/monitoring`}>
                  <Button variant="secondary" size="sm">
                    Live Monitoring
                  </Button>
                </Link>
                <Link href="/doctor/reports">
                  <Button variant="outline" size="sm">
                    Generate Report
                  </Button>
                </Link>
              </div>
            </div>
          </Card>

          {/* Vitals Grid — live updates every 2 s */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-heading font-semibold text-text-primary">
                Current Vitals
              </h2>
              <span className="inline-flex items-center gap-1.5 text-xs text-normal font-medium">
                <span className="w-2 h-2 rounded-full bg-status-normal animate-pulse" />
                Live
              </span>
            </div>
            <VitalsGrid vitals={vitals} />
          </div>

          {/* 24 hr Sparklines */}
          <Card padding="md">
            <h2 className="text-lg font-heading font-semibold text-text-primary mb-4">
              24-Hour Trends
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  label: 'Heart Rate',
                  data: hrSparkData,
                  color: '#ef4444',
                  unit: 'bpm',
                },
                {
                  label: 'SpO2',
                  data: spo2SparkData,
                  color: '#3b82f6',
                  unit: '%',
                },
                {
                  label: 'Temperature',
                  data: tempSparkData,
                  color: '#f59e0b',
                  unit: '°C',
                  decimals: 1,
                },
              ].map(({ label, data, color, unit, decimals = 0 }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl bg-sky-pale"
                >
                  <p className="text-xs font-semibold text-text-muted uppercase tracking-wide">
                    {label}
                  </p>
                  <SparkLine
                    data={data}
                    color={color}
                    width={220}
                    height={72}
                    strokeWidth={2}
                  />
                  <p className="text-xs text-text-muted">
                    Min{' '}
                    <span className="font-medium text-text-primary">
                      {Math.min(...data).toFixed(decimals)}
                    </span>{' '}
                    / Max{' '}
                    <span className="font-medium text-text-primary">
                      {Math.max(...data).toFixed(decimals)}
                    </span>{' '}
                    {unit}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* Device Status + Alerts side-by-side */}
          <div className="grid lg:grid-cols-2 gap-5 items-start">
            {/* Connected Devices */}
            <div>
              <h2 className="text-lg font-heading font-semibold text-text-primary mb-3">
                Connected Devices{' '}
                <span className="text-sm font-normal text-text-muted">
                  ({devices.length})
                </span>
              </h2>
              <Card padding="md">
                {devices.length === 0 ? (
                  <p className="text-text-muted text-sm text-center py-6">
                    No devices assigned to this patient.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {devices.map((device) => (
                      <DeviceStatusCard
                        key={device.id}
                        deviceName={device.name}
                        deviceType={device.type}
                        status={
                          device.status === 'connected' ? 'online' : 'offline'
                        }
                        lastSync={device.lastSync ?? new Date().toISOString()}
                        batteryLevel={device.batteryLevel}
                        className="shadow-none"
                      />
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Recent Alerts */}
            <div>
              <h2 className="text-lg font-heading font-semibold text-text-primary mb-3">
                Recent Alerts
              </h2>
              <Card padding="md">
                <div className="space-y-2">
                  {patientAlerts.map((alert) => (
                    <AlertItem
                      key={alert.id}
                      patientName={patient.name}
                      message={alert.message}
                      severity={alert.severity}
                      timestamp={alert.timestamp}
                      acknowledged={alert.acknowledged}
                      onAcknowledge={() => {}}
                    />
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-card-border">
                  <Link
                    href={`/doctor/patients/${id}/history`}
                    className="text-sm text-sky-dark hover:text-navy font-medium transition-colors"
                  >
                    View full alert history →
                  </Link>
                </div>
              </Card>
            </div>
          </div>

          {/* Bottom action strip */}
          <Card padding="md">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-text-primary">
                  Detailed Analysis
                </h3>
                <p className="text-sm text-text-muted mt-0.5">
                  Explore real-time charts, historical data and device health
                </p>
              </div>
              <div className="flex gap-3">
                <Link href={`/doctor/patients/${id}/history`}>
                  <Button variant="outline">View History</Button>
                </Link>
                <Link href={`/doctor/patients/${id}/monitoring`}>
                  <Button variant="secondary">Live Monitoring</Button>
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
