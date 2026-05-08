/**
 * VitalsGrid Component - MediPulse Design System
 * 4-column responsive grid for displaying vital signs
 * Uses D1 vitals data format: {pulse_rate, spo2, temperature, motion_data, timestamp}
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { VitalCard } from '@/components/ui/VitalCard';
import { getVitalStatus } from '@/lib/utils/vitalStatus';

export interface VitalData {
  pulse_rate: number | null;
  spo2: number | null;
  temperature: number | null;
  motion_data: string | null;
  timestamp: string;
  // Extended from InfluxDB
  isFalling?: boolean;
  isMoving?: boolean;
}

export interface VitalsGridProps {
  vitals: VitalData;
  className?: string;
}

// Helper function wraps getVitalStatus from data layer (uses VITAL_THRESHOLDS)
const getStatus = (type: 'pulse_rate' | 'spo2' | 'temperature', value: number | null): 'normal' | 'warning' | 'critical' => {
  if (value === null) return 'warning';
  return getVitalStatus(type, value);
};

// Parse motion state from is_falling/is_moving booleans (InfluxDB) or from
// the synthetic motion_data acc object (fallback for legacy/D1 data).
const parseMotionData = (
  motion: string | null,
  isFalling?: boolean,
  isMoving?: boolean,
): string => {
  if (isFalling) return 'Falling!';
  if (isMoving)  return 'Active';
  if (!motion) return 'Still';
  try {
    const parsed = typeof motion === 'string' ? JSON.parse(motion) : motion;
    const acc = parsed?.acc;
    if (!acc) return 'Still';
    const x = Math.abs(acc.x ?? 0);
    const y = Math.abs(acc.y ?? 0);
    const magnitude = Math.sqrt(x * x + y * y);
    if (magnitude > 1.5) return 'Falling!';
    if (magnitude > 0.5) return 'Active';
    if (magnitude > 0.15) return 'Moving';
    return 'Still';
  } catch {
    return 'Still';
  }
};

export const VitalsGrid: React.FC<VitalsGridProps> = React.memo(({ vitals, className }) => {
  const vitalsData = [
    {
      label: 'Heart Rate',
      value: vitals.pulse_rate !== null ? `${vitals.pulse_rate}` : '--',
      unit: 'bpm',
      status: getStatus('pulse_rate', vitals.pulse_rate),
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
    },
    {
      label: 'Blood Oxygen',
      value: vitals.spo2 !== null ? `${vitals.spo2}` : '--',
      unit: '%',
      status: getStatus('spo2', vitals.spo2),
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      label: 'Temperature',
      value: vitals.temperature !== null ? vitals.temperature.toFixed(1) : '--',
      unit: '°C',
      status: getStatus('temperature', vitals.temperature),
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19a3 3 0 006 0m-6 0H6a3 3 0 01-3-3V8a3 3 0 013-3h12a3 3 0 013 3v8a3 3 0 01-3 3h-3m-6 0v-4m0 0V9m0 6h6" />
        </svg>
      ),
    },
    {
      label: 'Motion',
      value: parseMotionData(vitals.motion_data, vitals.isFalling, vitals.isMoving),
      unit: '',
      status: vitals.isFalling ? 'critical' : vitals.isMoving ? 'warning' : ('normal' as 'normal' | 'warning' | 'critical'),
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
  ];

  return (
    <div className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4', className)}>
      {vitalsData.map((vital) => (
        <VitalCard
          key={vital.label}
          label={vital.label}
          value={vital.value}
          unit={vital.unit}
          status={vital.status as 'normal' | 'warning' | 'critical'}
          icon={vital.icon}
        />
      ))}
    </div>
  );
});

VitalsGrid.displayName = 'VitalsGrid';
