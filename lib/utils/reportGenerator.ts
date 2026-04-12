/**
 * Report Generator — D3 Healthcare
 * Computes vitals statistics from historical data and returns a typed ReportData
 * object consumed by PDFTemplate and the HTML preview.
 */

import type { D1VitalData } from '@/lib/types/vital';
import type { Patient } from '@/lib/types/patient';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface VitalStats {
  avg: number;
  min: number;
  max: number;
}

export interface ReportOptions {
  includeHR: boolean;
  includeSpo2: boolean;
  includeTemp: boolean;
  includeAlerts: boolean;
  includeCharts: boolean;
}

export interface AlertEntry {
  id: string;
  message: string;
  severity: 'critical' | 'warning' | 'info';
  timestamp: Date;
  acknowledged: boolean;
}

export interface ReportData {
  patient: Patient;
  dateFrom: string;
  dateTo: string;
  generatedAt: string;
  options: ReportOptions;
  vitals: {
    hr: VitalStats;
    spo2: VitalStats;
    temp: VitalStats;
  };
  /** Downsampled to ≤50 points for PDF sparklines */
  sparklines: {
    hr: number[];
    spo2: number[];
    temp: number[];
  };
  alerts: AlertEntry[];
  totalReadings: number;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function computeStats(values: number[]): VitalStats {
  if (values.length === 0) return { avg: 0, min: 0, max: 0 };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const avg =
    Math.round((values.reduce((s, v) => s + v, 0) / values.length) * 10) / 10;
  return { avg, min, max };
}

function downsample(arr: number[], target = 50): number[] {
  if (arr.length <= target) return arr;
  const step = arr.length / target;
  return Array.from({ length: target }, (_, i) => arr[Math.floor(i * step)]);
}

function formatDateLabel(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

// ── Main export ───────────────────────────────────────────────────────────────

/**
 * Compute all statistics and sparkline data needed to render the PDF report.
 * Filters historical data to the selected date range when provided.
 */
export function computeReportData(
  patient: Patient,
  historicalData: D1VitalData[],
  alerts: AlertEntry[],
  dateFrom: string,
  dateTo: string,
  options: ReportOptions,
): ReportData {
  const fromMs = dateFrom ? new Date(dateFrom).getTime() : 0;
  const toMs = dateTo ? new Date(`${dateTo}T23:59:59`).getTime() : Infinity;

  const filtered =
    dateFrom || dateTo
      ? historicalData.filter(
          (d) => d.timestamp >= fromMs && d.timestamp <= toMs,
        )
      : historicalData;

  // Fall back to full dataset if the filter yields nothing
  const data = filtered.length > 0 ? filtered : historicalData;

  const hrValues = data.map((d) => d.pulse_rate);
  const spo2Values = data.map((d) => d.spo2);
  const tempValues = data.map((d) => d.temperature);

  const filteredAlerts = alerts.filter((a) => {
    const t = a.timestamp.getTime();
    return t >= fromMs && t <= toMs;
  });

  const effectiveDateFrom =
    dateFrom ||
    new Date(data[0]?.timestamp ?? Date.now()).toISOString().slice(0, 10);
  const effectiveDateTo =
    dateTo ||
    new Date(data[data.length - 1]?.timestamp ?? Date.now())
      .toISOString()
      .slice(0, 10);

  return {
    patient,
    dateFrom: effectiveDateFrom,
    dateTo: effectiveDateTo,
    generatedAt: new Date().toLocaleString('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }),
    options,
    vitals: {
      hr: computeStats(hrValues),
      spo2: computeStats(spo2Values),
      temp: computeStats(tempValues),
    },
    sparklines: {
      hr: downsample(hrValues),
      spo2: downsample(spo2Values),
      temp: downsample(tempValues),
    },
    alerts: filteredAlerts,
    totalReadings: data.length,
  };
}

/**
 * Format a date string for display in the report header/footer.
 */
export function formatReportPeriod(dateFrom: string, dateTo: string): string {
  return `${formatDateLabel(dateFrom)} – ${formatDateLabel(dateTo)}`;
}
