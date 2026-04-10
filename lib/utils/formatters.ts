import { format, formatDistance, formatDistanceToNow } from 'date-fns';

/**
 * Format date to readable string
 */
export const formatDate = (date: Date | string | number, formatStr: string = 'MMM d, yyyy'): string => {
  const dateObj = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  return format(dateObj, formatStr);
};

/**
 * Format date to time string
 */
export const formatTime = (date: Date | string | number): string => {
  const dateObj = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  return format(dateObj, 'h:mm a');
};

/**
 * Format date to relative time ("2 hours ago")
 */
export const formatRelativeTime = (date: Date | string | number): string => {
  const dateObj = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  return formatDistanceToNow(dateObj, { addSuffix: true });
};

/**
 * Format vitals value with unit
 */
export const formatVital = (value: number, type: 'pulse_rate' | 'spo2' | 'temperature'): string => {
  switch (type) {
    case 'pulse_rate':
      return `${Math.round(value)} bpm`;
    case 'spo2':
      return `${Math.round(value)}%`;
    case 'temperature':
      return `${value.toFixed(1)}°C`;
    default:
      return String(value);
  }
};

/**
 * Format number with commas
 */
export const formatNumber = (num: number): string => {
  return num.toLocaleString('en-US');
};

/**
 * Truncate text with ellipsis
 */
export const truncate = (text: string, length: number): string => {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
};
/**
 * Formatting Utilities
 * Date, time, numbers, and health data formatters
 */

import { format, formatDistanceToNow, parseISO } from "date-fns";
import type { VitalType, RiskLevel, PatientStatus, AlertSeverity } from "@/lib/types";

// ============================================================================
// Date & Time Formatters
// ============================================================================

/**
 * Format date to readable string
 * @example "Apr 10, 2026"
 */
export function formatDate(date: Date | string): string {
  const dateObj = typeof date === "string" ? parseISO(date) : date;
  return format(dateObj, "MMM dd, yyyy");
}

/**
 * Format time to readable string
 * @example "2:30 PM"
 */
export function formatTime(date: Date | string): string {
  const dateObj = typeof date === "string" ? parseISO(date) : date;
  return format(dateObj, "h:mm a");
}

/**
 * Format date and time
 * @example "Apr 10, 2026 at 2:30 PM"
 */
export function formatDateTime(date: Date | string): string {
  const dateObj = typeof date === "string" ? parseISO(date) : date;
  return format(dateObj, "MMM dd, yyyy 'at' h:mm a");
}

/**
 * Format relative time (e.g., "2 minutes ago")
 */
export function formatRelativeTime(date: Date | string): string {
  const dateObj = typeof date === "string" ? parseISO(date) : date;
  return formatDistanceToNow(dateObj, { addSuffix: true });
}

/**
 * Format timestamp for charts (short format)
 * @example "14:30" or "Apr 10"
 */
export function formatChartTimestamp(date: Date | string, range: "short" | "long" = "short"): string {
  const dateObj = typeof date === "string" ? parseISO(date) : date;
  if (range === "short") {
    return format(dateObj, "HH:mm");
  }
  return format(dateObj, "MMM dd");
}

// ============================================================================
// Number Formatters
// ============================================================================

/**
 * Format number with thousand separators
 * @example 1234567 => "1,234,567"
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

/**
 * Format percentage
 * @example 0.856 => "85.6%"
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

// ============================================================================
// Vital Sign Formatters
// ============================================================================

/**
 * Get unit for vital type
 */
export function getVitalUnit(vitalType: VitalType): string {
  const units: Record<VitalType, string> = {
    heartRate: "bpm",
    pulse: "bpm",
    oxygen: "%",
    temperature: "°C",
  };
  return units[vitalType];
}

/**
 * Format vital value with unit
 * @example (98.6, "temperature") => "98.6°C"
 */
export function formatVital(value: number, vitalType: VitalType): string {
  const unit = getVitalUnit(vitalType);
  const decimals = vitalType === "temperature" ? 1 : 0;
  return `${value.toFixed(decimals)}${unit}`;
}

/**
 * Get vital label
 */
export function getVitalLabel(vitalType: VitalType): string {
  const labels: Record<VitalType, string> = {
    heartRate: "Heart Rate",
    pulse: "Pulse",
    oxygen: "Oxygen Level",
    temperature: "Temperature",
  };
  return labels[vitalType];
}

// ============================================================================
// Status & Risk Formatters
// ============================================================================

/**
 * Get color class for patient status
 */
export function getStatusColor(status: PatientStatus): string {
  const colors: Record<PatientStatus, string> = {
    stable: "text-safe bg-safe/10 border-safe/20",
    warning: "text-warning bg-warning/10 border-warning/20",
    critical: "text-critical bg-critical/10 border-critical/20",
  };
  return colors[status];
}

/**
 * Get color class for risk level
 */
export function getRiskColor(risk: RiskLevel): string {
  const colors: Record<RiskLevel, string> = {
    low: "text-safe bg-safe/10",
    medium: "text-info bg-info/10",
    high: "text-warning bg-warning/10",
    critical: "text-critical bg-critical/10",
  };
  return colors[risk];
}

/**
 * Get color class for alert severity
 */
export function getAlertColor(severity: AlertSeverity): string {
  const colors: Record<AlertSeverity, string> = {
    info: "text-info bg-info/10 border-info/20",
    warning: "text-warning bg-warning/10 border-warning/20",
    critical: "text-critical bg-critical/10 border-critical/20",
  };
  return colors[severity];
}

/**
 * Format status text with proper capitalization
 */
export function formatStatus(status: PatientStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

/**
 * Format risk level text
 */
export function formatRiskLevel(risk: RiskLevel): string {
  if (risk === "critical") return "Critical";
  return risk.charAt(0).toUpperCase() + risk.slice(1) + " Risk";
}

// ============================================================================
// Chart Data Formatters
// ============================================================================

/**
 * Format Y-axis label for charts
 */
export function formatChartYAxis(value: number, vitalType: VitalType): string {
  const unit = getVitalUnit(vitalType);
  return `${value}${unit}`;
}

/**
 * Format tooltip value for charts
 */
export function formatChartTooltip(value: number, vitalType: VitalType, timestamp?: Date): string {
  const formattedValue = formatVital(value, vitalType);
  if (timestamp) {
    const time = formatTime(timestamp);
    return `${formattedValue} at ${time}`;
  }
  return formattedValue;
}

// ============================================================================
// Miscellaneous Formatters
// ============================================================================

/**
 * Format file size
 * @example 1536 => "1.5 KB"
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}

/**
 * Truncate text with ellipsis
 * @example ("Long text here", 10) => "Long text..."
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

/**
 * Get initials from name
 * @example "John Doe" => "JD"
 */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
