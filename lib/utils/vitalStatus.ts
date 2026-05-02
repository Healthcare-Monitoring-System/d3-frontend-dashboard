import { VITAL_THRESHOLDS } from '@/lib/types/vital';

/**
 * Determine vital status based on configured thresholds.
 */
export const getVitalStatus = (
  type: keyof typeof VITAL_THRESHOLDS,
  value: number
): 'normal' | 'warning' | 'critical' => {
  const thresholds = VITAL_THRESHOLDS[type] as {
    critical: { min?: number; max?: number };
    warning:  { min?: number; max?: number };
  };

  if (thresholds.critical.min !== undefined && value < thresholds.critical.min) return 'critical';
  if (thresholds.critical.max !== undefined && value > thresholds.critical.max) return 'critical';
  if (thresholds.warning.min  !== undefined && value < thresholds.warning.min)  return 'warning';
  if (thresholds.warning.max  !== undefined && value > thresholds.warning.max)  return 'warning';

  return 'normal';
};
