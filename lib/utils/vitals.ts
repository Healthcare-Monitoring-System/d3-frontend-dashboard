/**
 * Vital sign utilities — shared between doctor and patient pages.
 */
import type { D1VitalData } from '@/lib/types/vital';
import type { VitalData } from '@/components/medical/VitalsGrid';

/**
 * Maps a raw D1VitalData reading into the VitalsGrid VitalData shape.
 * Serialises motion_data (object) → JSON string.
 */
export function toVitalData(raw: D1VitalData & { patientId?: string }): VitalData {
  return {
    pulse_rate: raw.pulse_rate,
    spo2: raw.spo2,
    temperature: raw.temperature,
    motion_data: JSON.stringify(raw.motion_data),
    timestamp: new Date(raw.timestamp).toISOString(),
    isFalling: raw.isFalling,
    isMoving: raw.isMoving,
  };
}
