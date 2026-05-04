/**
 * D1 Device Data Format (from D1 team specification)
 * This matches the exact JSON structure provided by IoT devices
 */
export interface D1VitalData {
  timestamp: number; // Unix epoch in milliseconds
  temperature: number; // in °C
  spo2: number; // in % (oxygen saturation)
  pulse_rate: number; // in BPM (beats per minute)
  motion_data: {
    acc: {
      x: number;
      y: number;
      z: number;
    };
    gyro: {
      x: number;
      y: number;
      z: number;
    };
  };
  // Extended fields from InfluxDB / backend
  isFalling?: boolean;
  isMoving?: boolean;
  deviceId?: string;
  hrStatus?: string | null;
  spo2Status?: string | null;
  tempStatus?: string | null;
  overallStatus?: string | null;
  riskScore?: number | null;
}

/**
 * Internal UI representation of vitals
 * Extends D1 format with additional metadata for UI
 */
export interface VitalReading extends D1VitalData {
  patientId: string;
  deviceId?: string;
  status: 'normal' | 'warning' | 'critical';
  trend?: 'up' | 'down' | 'stable';
}

/**
 * Individual vital sign with metadata
 */
export interface VitalSign {
  label: string; // "Heart Rate", "Oxygen Level", "Temperature"
  value: number;
  unit: string; // "bpm", "%", "°C"
  status: 'normal' | 'warning' | 'critical';
  threshold?: {
    critical: { min?: number; max?: number };
    warning: { min?: number; max?: number };
  };
  trend?: 'up' | 'down' | 'stable';
  lastUpdated: Date;
}

/**
 * Time-series data point for charts
 */
export interface VitalDataPoint {
  timestamp: number;
  value: number;
}

/**
 * Vital thresholds for determining status
 */
export const VITAL_THRESHOLDS = {
  pulse_rate: {
    critical: { min: 40, max: 120 },
    warning: { min: 50, max: 100 },
  },
  spo2: {
    critical: { min: 90 },
    warning: { min: 94 },
  },
  temperature: {
    critical: { min: 35.5, max: 39.0 },
    warning: { min: 36.0, max: 38.0 },
  },
} as const;
