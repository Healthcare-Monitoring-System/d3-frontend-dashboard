'use client';

import { use, useState, useCallback, useMemo, useTransition, useEffect } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LineChart } from '@/components/charts/LineChart';
import type { DataPoint, ChartTimeRange } from '@/components/charts/LineChart';
import type { TimeRange } from '@/components/charts/TimeRangeSelector';
import { DeviceStatusCard } from '@/components/medical/DeviceStatusCard';
import { EmptyState } from '@/components/notifications/EmptyState';
import { SkeletonChart } from '@/components/notifications/Skeleton';
import { usePatientStore } from '@/lib/stores/patientStore';
import { useDeviceStore } from '@/lib/stores/deviceStore';
import { useVitalStore } from '@/lib/stores/vitalStore';
import { getInitials } from '@/lib/utils/getInitials';
import { apiClient } from '@/lib/api/client';
import type { VitalUpdate } from '@/lib/stores/vitalStore';

const TIME_RANGES: TimeRange[] = ['5m', '1h', '24h'];

// TimeRange → ChartTimeRange mapping
const TO_CHART_RANGE: Record<TimeRange, ChartTimeRange> = { '5m': '5m', '1h': '1h', '24h': '24h' };

// Stable empty array — must be module-level to avoid new reference on every render
const EMPTY_VITALS: never[] = [];

// How many rows to fetch — enough to cover the time range at up to 1 reading/s
const LIMIT_MAP: Record<TimeRange, number> = { '5m': 300, '1h': 300, '24h': 1440 };
// Time window in ms for each range
const RANGE_MS: Record<TimeRange, number> = {
  '5m':  5  * 60 * 1000,
  '1h':  60 * 60 * 1000,
  '24h': 24 * 60 * 60 * 1000,
};

interface ChartState {
  hr: DataPoint[];
  spo2: DataPoint[];
  temp: DataPoint[];
}

function vitalsToChartState(data: VitalUpdate[]): ChartState {
  return {
    hr:   data.map((d) => ({ timestamp: new Date(d.timestamp), value: d.pulse_rate })),
    spo2: data.map((d) => ({ timestamp: new Date(d.timestamp), value: d.spo2 })),
    temp: data.map((d) => ({ timestamp: new Date(d.timestamp), value: d.temperature })),
  };
}
const CHART_CONFIGS = [
  {
    key: 'hr' as const,
    label: 'Heart Rate',
    unit: 'bpm',
    color: 'var(--color-chart-primary)',
    normalRange: { min: 60, max: 100 },
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
      </svg>
    ),
  },
  {
    key: 'spo2' as const,
    label: 'Oxygen Level (SpO2)',
    unit: '%',
    color: 'var(--color-chart-secondary)',
    normalRange: { min: 94, max: 100 },
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m9.536-3.536A9 9 0 113.464 17.536M21 12a9 9 0 01-9 9" />
      </svg>
    ),
  },
  {
    key: 'temp' as const,
    label: 'Temperature',
    unit: '°C',
    color: 'var(--color-chart-tertiary)',
    normalRange: { min: 36.5, max: 37.5 },
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 9V3.75M9 15a3 3 0 100-6 3 3 0 000 6zm0 0v5.25" />
      </svg>
    ),
  },
] as const;

export default function PatientMonitoringPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [timeRange, setTimeRange] = useState<TimeRange>('5m');
  const [isRefreshing, startRefreshing] = useTransition();
  // Per-range cache so fetches don't overwrite each other
  const [historicalMap, setHistoricalMap] = useState<Record<TimeRange, ChartState>>({
    '5m':  { hr: [], spo2: [], temp: [] },
    '1h':  { hr: [], spo2: [], temp: [] },
    '24h': { hr: [], spo2: [], temp: [] },
  });
  const [isLoadingChart, setIsLoadingChart] = useState(false);

  const { getById: getPatient, fetchPatients } = usePatientStore();
  const { devices: allDevices, fetchDevices } = useDeviceStore();
  useEffect(() => { fetchPatients(); fetchDevices(); }, [fetchPatients, fetchDevices]);

  const patient = getPatient(id);
  const devices = allDevices.filter((d) => d.assignedPatient === id);

  // Subscribe to live vitals from vitalStore (populated by Supabase Realtime / Socket.IO)
  const vitalHistoryRaw = useVitalStore((state) => state.history[id]);
  const vitalHistory = vitalHistoryRaw ?? EMPTY_VITALS;

  // Fetch historical data — stored per range so concurrent fetches don't collide
  const loadHistorical = useCallback(async (range: TimeRange) => {
    setIsLoadingChart(true);
    try {
      const data = await apiClient.getVitals(id, LIMIT_MAP[range]);
      let chartState: ChartState;
      if (range === '5m' || range === '1h') {
        // Filter to exact time window so old rows beyond the range don't appear
        const cutoff = Date.now() - RANGE_MS[range];
        chartState = vitalsToChartState(data.filter((d) => d.timestamp >= cutoff));
      } else {
        chartState = vitalsToChartState(data);
      }
      setHistoricalMap((prev) => ({ ...prev, [range]: chartState }));
    } catch {
      // keep previous data on error
    } finally {
      setIsLoadingChart(false);
    }
  }, [id]);

  // On mount: load 5m and 1h in parallel so both are ready immediately
  useEffect(() => {
    loadHistorical('5m');
    loadHistorical('1h');
  }, [loadHistorical]);

  const handleTimeRange = useCallback((range: TimeRange) => {
    startRefreshing(() => setTimeRange(range));
    loadHistorical(range);
  }, [loadHistorical]);

  // Chart data:
  //   5m  → live store filtered to last 5 min, fallback to 5m DB cache
  //   1h/24h → DB cache for that range, with newer live readings merged on top
  const chartData = useMemo((): ChartState => {
    const historical = historicalMap[timeRange];
    if (timeRange === '5m') {
      const cutoff = Date.now() - RANGE_MS['5m'];
      const live = vitalHistory.filter((d) => d.timestamp >= cutoff);
      if (live.length > 0) return vitalsToChartState(live);
      if (historical.hr.length > 0) return historical;
      return { hr: [], spo2: [], temp: [] };
    }
    // For 1h/24h: merge any newer live readings on top of historical
    if (vitalHistory.length > 0 && historical.hr.length > 0) {
      const lastHistTs = (historical.hr[historical.hr.length - 1].timestamp as Date).getTime();
      const cutoff = Date.now() - RANGE_MS[timeRange];
      const newer = vitalHistory.filter((d) => d.timestamp > lastHistTs && d.timestamp >= cutoff);
      if (newer.length > 0) {
        return {
          hr:   [...historical.hr,   ...newer.map((d) => ({ timestamp: new Date(d.timestamp), value: d.pulse_rate }))],
          spo2: [...historical.spo2, ...newer.map((d) => ({ timestamp: new Date(d.timestamp), value: d.spo2 }))],
          temp: [...historical.temp, ...newer.map((d) => ({ timestamp: new Date(d.timestamp), value: d.temperature }))],
        };
      }
    }
    return historical;
  }, [timeRange, vitalHistory, historicalMap]);

  const isLive = timeRange === '5m';

  if (!patient) {
    return (
      <RoleLayout allowedRole="doctor">
        <DashboardShell title="Patient Not Found">
          <div className="text-center py-20">
            <p className="text-text-muted text-lg mb-5">
              Patient <span className="font-mono font-medium">{id}</span> was not found.
            </p>
            <Link href="/doctor/patients">
              <Button variant="secondary">Back to Patients</Button>
            </Link>
          </div>
        </DashboardShell>
      </RoleLayout>
    );
  }

  const latestValues = {
    hr:   chartData.hr[chartData.hr.length - 1]?.value ?? 0,
    spo2: chartData.spo2[chartData.spo2.length - 1]?.value ?? 0,
    temp: chartData.temp[chartData.temp.length - 1]?.value ?? 0,
  };

  return (
    <RoleLayout allowedRole="doctor">
      <DashboardShell title={`Monitoring — ${patient.name}`}>
        <div className="space-y-5 max-w-7xl mx-auto">

          {/* Back navigation */}
          <Link
            href={`/doctor/patients/${id}`}
            className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text-primary transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Overview
          </Link>

          {/* Patient mini-header + export */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-navy to-sky-dark flex items-center justify-center text-on-brand text-sm font-bold font-heading shadow-sm flex-shrink-0">
                {getInitials(patient.name)}
              </div>
              <div>
                <p className="font-semibold text-text-primary">{patient.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <StatusBadge status={patient.status} />
                  <span className="text-xs text-text-muted">
                    {patient.condition}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {isLive && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-normal bg-status-normal-bg px-2.5 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-status-normal animate-pulse" />
                  LIVE
                </span>
              )}
              <Button
                variant="outline"
                size="sm"
                leftIcon={
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                }
              >
                Export Data
              </Button>
            </div>
          </div>

          {/* Charts — 2-column grid on desktop */}
          <div className="grid lg:grid-cols-2 gap-5">
            {CHART_CONFIGS.map(({ key, label, unit, color, normalRange, icon }) => {
              const latest = latestValues[key];
              const isNormal = latest >= normalRange.min && latest <= normalRange.max;

              return (
                <Card key={key} padding="none" className="overflow-hidden">
                  {/* Card header: icon + label | current value + inline time-range buttons */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 sm:px-5 pt-4 pb-2">
                    <div className="flex items-center gap-2">
                      <span style={{ color }} className="opacity-90">{icon}</span>
                      <span className="text-base font-heading font-semibold text-text-primary">
                        {label}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Current value readout */}
                      <div className="text-right">
                        <span
                          className="text-xl font-bold tabular-nums"
                          style={{ color: isNormal ? color : 'var(--color-critical)' }}
                        >
                          {key === 'temp' ? latest.toFixed(1) : Math.round(latest)}
                        </span>
                        <span className="text-xs text-text-muted ml-0.5">{unit}</span>
                      </div>

                      {/* Inline time-range buttons */}
                      <div className="flex rounded-lg border border-card-border bg-sky-pale dark:bg-surface-hover p-0.5 gap-0.5">
                        {TIME_RANGES.map((r) => (
                          <button
                            key={r}
                            onClick={() => handleTimeRange(r)}
                            aria-pressed={timeRange === r}
                            aria-busy={isRefreshing && timeRange !== r}
                            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                              timeRange === r
                                ? 'bg-navy text-on-brand shadow-sm'
                                : 'text-text-muted hover:text-navy dark:hover:text-sky'
                            }`}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Chart */}
                  <div className="px-1 sm:px-2 pb-2">
                    {isRefreshing || (isLoadingChart && chartData[key].length === 0) ? (
                      <SkeletonChart height={190} />
                    ) : (
                      <LineChart
                        data={chartData[key]}
                        color={color}
                        showArea
                        height={190}
                        normalRange={normalRange}
                        showDots={false}
                        timeRange={TO_CHART_RANGE[timeRange]}
                      />
                    )}
                  </div>

                  {/* Normal range footer */}
                  <div className="px-4 sm:px-5 pb-3">
                    <p className="text-xs text-text-muted">
                      Normal:{' '}
                      <span className="font-medium text-text-primary">
                        {normalRange.min}–{normalRange.max} {unit}
                      </span>
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Device Status Panel */}
          <Card padding="md">
            <h3 className="text-lg font-heading font-semibold text-text-primary mb-4">
              Connected Devices{' '}
              <span className="text-sm font-normal text-text-muted">
                ({devices.length})
              </span>
            </h3>
            {devices.length === 0 ? (
              <EmptyState
                title="No devices assigned"
                description="Assign a monitoring device to unlock live charts and device health updates."
                actionLabel="View history"
                actionHref={`/doctor/patients/${id}/history`}
                className="shadow-none"
              />
            ) : (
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
            )}
          </Card>

          {/* Bottom navigation */}
          <div className="flex gap-3 justify-end">
            <Link href={`/doctor/patients/${id}/history`}>
              <Button variant="outline">View History</Button>
            </Link>
            <Link href="/doctor/reports">
              <Button variant="secondary">Generate Report</Button>
            </Link>
          </div>

        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
