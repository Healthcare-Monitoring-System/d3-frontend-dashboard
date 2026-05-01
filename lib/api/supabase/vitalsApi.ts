import { supabase } from '@/lib/supabase';
import type { VitalUpdate } from '@/lib/stores/vitalStore';

// ── raw DB row ─────────────────────────────────────────────────────────────

interface DbVitalReading {
  id: number;
  patient_id: number;
  device_id: string | null;
  ts: string;
  pulse: number;
  blood_oxygen: number;
  temperature: number;
  overall_status: string | null;
}

// ── mapper ─────────────────────────────────────────────────────────────────

/**
 * Maps a vitals_readings DB row to the VitalUpdate shape the UI consumes.
 * The D2 schema stores motion as is_falling/is_moving booleans rather than
 * raw acc/gyro vectors, so motion_data is zeroed — kept for type compatibility.
 */
function toVitalUpdate(row: DbVitalReading): VitalUpdate {
  return {
    patientId: String(row.patient_id),
    timestamp: new Date(row.ts).getTime(),
    temperature: row.temperature,
    spo2: row.blood_oxygen,
    pulse_rate: row.pulse,
    motion_data: {
      acc: { x: 0, y: 0, z: 0 },
      gyro: { x: 0, y: 0, z: 0 },
    },
  };
}

// ── public API ─────────────────────────────────────────────────────────────

/**
 * Fetch the last `limit` vitals readings for a patient, newest first.
 */
export async function getVitals(
  patientId: string,
  limit = 100,
): Promise<VitalUpdate[]> {
  const { data, error } = await supabase
    .from('vitals_readings')
    .select('id, patient_id, device_id, ts, pulse, blood_oxygen, temperature, overall_status')
    .eq('patient_id', Number(patientId))
    .order('ts', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);

  return (data as DbVitalReading[]).map(toVitalUpdate).reverse();
}

/**
 * Fetch the single most recent vital reading for a patient.
 * Returns null if the patient has no readings yet.
 */
export async function getLatestVital(patientId: string): Promise<VitalUpdate | null> {
  const { data, error } = await supabase
    .from('vitals_readings')
    .select('id, patient_id, device_id, ts, pulse, blood_oxygen, temperature, overall_status')
    .eq('patient_id', Number(patientId))
    .order('ts', { ascending: false })
    .limit(1)
    .single();

  if (error) return null;

  return toVitalUpdate(data as DbVitalReading);
}
