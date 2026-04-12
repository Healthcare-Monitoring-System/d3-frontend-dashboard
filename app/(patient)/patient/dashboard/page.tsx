'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { VitalsGrid } from '@/components/medical/VitalsGrid';
import type { VitalData } from '@/components/medical/VitalsGrid';
import { SparkLine } from '@/components/charts/SparkLine';
import { DeviceStatusCard } from '@/components/medical/DeviceStatusCard';
import { useAuthStore } from '@/lib/stores/authStore';
import { getInitials } from '@/lib/utils/getInitials';
import {
  mockPatients,
  mockDevices,
  generateVitalReading,
  generateHistoricalData,
} from '@/lib/api/mock/mockData';

const STATUS_CONFIG = {
  normal:   { label: 'All Clear',        bg: 'bg-normal-bg',   text: 'text-normal',   dot: 'bg-normal'   },
  warning:  { label: 'Needs Monitoring', bg: 'bg-warning-bg',  text: 'text-warning',  dot: 'bg-warning'  },
  critical: { label: 'Contact Doctor',   bg: 'bg-critical-bg', text: 'text-critical', dot: 'bg-critical' },
} as const;

function toVitalData(raw: ReturnType<typeof generateVitalReading>): VitalData {
  return {
    pulse_rate: raw.pulse_rate,
    spo2: raw.spo2,
    temperature: raw.temperature,
    motion_data: JSON.stringify(raw.motion_data),
    timestamp: new Date(raw.timestamp).toISOString(),
  };
}

export default function PatientDashboardPage() {
  const { user } = useAuthStore();

  const patient = useMemo(
    () => mockPatients.find((p) => p.id === user?.id) ?? mockPatients[0],
    [user]
  );

  const devices = useMemo(
    () => mockDevices.filter((d) => d.assignedPatient === patient.id),
    [patient.id]
  );

  const [vitals, setVitals] = useState<VitalData>(
    () => toVitalData(generateVitalReading(patient.id))
  );

  // Sparkline state initialised from 24-hr history, then appended live every 2 s
  const SPARK_MAX = 50;
  const initSpark = () => {
    const hist = generateHistoricalData(patient.id, 24).filter((_, i) => i % 4 === 0);
    return {
      hr:   hist.map((d) => d.pulse_rate),
      spo2: hist.map((d) => d.spo2),
      temp: hist.map((d) => d.temperature),
    };
  };
  const [hrSparkData,   setHrSpark]   = useState<number[]>(() => initSpark().hr);
  const [spo2SparkData, setSpo2Spark] = useState<number[]>(() => initSpark().spo2);
  const [tempSparkData, setTempSpark] = useState<number[]>(() => initSpark().temp);

  // Live vitals + sparkline update every 2 s
  useEffect(() => {
    const interval = setInterval(() => {
      const raw = generateVitalReading(patient.id);
      setVitals(toVitalData(raw));
      setHrSpark((prev)   => [...prev.slice(-(SPARK_MAX - 1)), raw.pulse_rate]);
      setSpo2Spark((prev) => [...prev.slice(-(SPARK_MAX - 1)), raw.spo2]);
      setTempSpark((prev) => [...prev.slice(-(SPARK_MAX - 1)), raw.temperature]);
    }, 2000);
    return () => clearInterval(interval);
  }, [patient.id]);

  // Today's summary averages (8-hour window)
  const todayData = useMemo(
    () => generateHistoricalData(patient.id, 8),
    [patient.id]
  );
  const { avgHR, avgSpO2 } = useMemo(() => ({
    avgHR:   Math.round(todayData.reduce((s, d) => s + d.pulse_rate, 0) / todayData.length),
    avgSpO2: Math.round(todayData.reduce((s, d) => s + d.spo2,       0) / todayData.length),
  }), [todayData]);

  const status = STATUS_CONFIG[patient.status];

  return (
    <RoleLayout allowedRole="patient">
      <DashboardShell title="My Dashboard">
        <div className="space-y-6 max-w-5xl mx-auto">

          {/* Patient greeting + status */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-navy to-sky-dark flex items-center justify-center text-white text-lg font-bold font-heading flex-shrink-0 shadow-md">
                {getInitials(patient.name)}
              </div>
              <div>
                <h2 className="text-2xl font-heading font-bold text-text-primary">
                  Hello, {patient.name.split(' ')[0]}
                </h2>
                <p className="text-text-muted text-sm mt-0.5">
                  {patient.condition} · Room {patient.roomNumber}
                </p>
              </div>
            </div>
            <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold ${status.bg} ${status.text}`}>
              <span className={`w-2 h-2 rounded-full animate-pulse ${status.dot}`} />
              {status.label}
            </span>
          </div>

          {/* Current vitals — live */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-heading font-semibold text-text-primary">Current Vitals</h3>
              <span className="inline-flex items-center gap-1.5 text-xs text-normal font-medium">
                <span className="w-2 h-2 rounded-full bg-normal animate-pulse" />
                Live
              </span>
            </div>
            <VitalsGrid vitals={vitals} />
          </div>

          {/* 24-Hour Sparklines */}
          <Card padding="md">
            <h3 className="text-lg font-heading font-semibold text-text-primary mb-4">24-Hour Trends</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Heart Rate', data: hrSparkData, color: '#ef4444', unit: 'bpm', decimals: 0 },
                { label: 'SpO2', data: spo2SparkData, color: '#3b82f6', unit: '%', decimals: 0 },
                { label: 'Temperature', data: tempSparkData, color: '#f59e0b', unit: '°C', decimals: 1 },
              ].map(({ label, data, color, unit, decimals }) => (
                <div key={label} className="flex flex-col items-center gap-2 p-4 rounded-xl bg-sky-pale">
                  <p className="text-xs font-semibold text-text-muted uppercase tracking-wide">{label}</p>
                  <SparkLine data={data} color={color} width={220} height={72} strokeWidth={2} />
                  <p className="text-xs text-text-muted">
                    Min <span className="font-medium text-text-primary">{Math.min(...data).toFixed(decimals)}</span>
                    {' '}/ Max <span className="font-medium text-text-primary">{Math.max(...data).toFixed(decimals)}</span> {unit}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* Today's Summary */}
          <div>
            <h3 className="text-lg font-heading font-semibold text-text-primary mb-3">Today&apos;s Summary</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  label: "Avg Heart Rate",
                  value: `${avgHR} bpm`,
                  sub: avgHR > 100 ? 'Above normal' : avgHR < 60 ? 'Below normal' : 'Normal range',
                  accent: avgHR > 100 || avgHR < 60 ? 'text-warning' : 'text-normal',
                  icon: (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                    </svg>
                  ),
                },
                {
                  label: "Avg SpO2",
                  value: `${avgSpO2}%`,
                  sub: avgSpO2 < 94 ? 'Below normal' : 'Normal range',
                  accent: avgSpO2 < 94 ? 'text-warning' : 'text-normal',
                  icon: (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <circle cx="12" cy="12" r="9" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01" />
                    </svg>
                  ),
                },
                {
                  label: "Activity Level",
                  value: "Moderate",
                  sub: 'Based on motion sensor',
                  accent: 'text-text-primary',
                  icon: (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  ),
                },
              ].map(({ label, value, sub, accent, icon }) => (
                <Card key={label} variant="bordered" padding="md">
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center bg-sky-pale ${accent} shrink-0`}>
                      {icon}
                    </div>
                    <div>
                      <p className="text-xs text-text-muted font-medium">{label}</p>
                      <p className={`text-xl font-bold mt-0.5 ${accent}`}>{value}</p>
                      <p className="text-xs text-text-muted mt-0.5">{sub}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Assigned Devices */}
          {devices.length > 0 && (
            <div>
              <h3 className="text-lg font-heading font-semibold text-text-primary mb-3">
                My Devices{' '}
                <span className="text-sm font-normal text-text-muted">({devices.length})</span>
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {devices.map((device) => (
                  <DeviceStatusCard
                    key={device.id}
                    deviceName={device.name}
                    deviceType={device.type}
                    status={device.status === 'connected' ? 'online' : 'offline'}
                    lastSync={device.lastSync ?? new Date().toISOString()}
                    batteryLevel={device.batteryLevel}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Care team + quick links */}
          <div className="grid sm:grid-cols-2 gap-4">
            <Card padding="md">
              <h3 className="text-base font-heading font-semibold text-text-primary mb-3">My Care Team</h3>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-navy to-sky-dark flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {getInitials(patient.assignedDoctorName ?? 'DR')}
                </div>
                <div>
                  <p className="font-semibold text-text-primary">{patient.assignedDoctorName}</p>
                  <p className="text-sm text-text-muted">Attending Physician</p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-card-border text-xs text-text-muted space-y-1">
                <p>Admitted: <span className="text-text-primary font-medium">{patient.admissionDate}</span></p>
                {patient.roomNumber && (
                  <p>Room: <span className="text-text-primary font-medium">{patient.roomNumber}</span></p>
                )}
              </div>
            </Card>

            <Card padding="md">
              <h3 className="text-base font-heading font-semibold text-text-primary mb-3">Quick Links</h3>
              <div className="space-y-2">
                <Link href="/patient/my-health" className="flex items-center gap-2 text-sm text-sky-dark hover:text-navy font-medium transition-colors py-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  View Health History
                </Link>
                <Link href="/patient/settings" className="flex items-center gap-2 text-sm text-sky-dark hover:text-navy font-medium transition-colors py-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Account Settings
                </Link>
              </div>
            </Card>
          </div>

        </div>
      </DashboardShell>
    </RoleLayout>
  );
}

