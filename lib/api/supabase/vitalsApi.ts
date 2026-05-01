import { supabase } from '@/lib/supabase';
import type { VitalUpdate } from '@/lib/stores/vitalStore';

// ── device lookup helper ───────────────────────────────────────────────────

/**
 * Returns the device_id assigned to this patient, or null if none.
 * Used as a fallback when vitals_readings.patient_id is still NULL.
 */
async function getDeviceIdForPatient(patientId: string): Promise<string | null> {
  const { data } = await supabase
    .from('patient_device_assignments')
    .select('device_id')
    .eq('patient_id', Number(patientId))
    .limit(1)
    .single();
  return (data as { device_id: string } | null)?.device_id ?? null;
}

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
 * Primary query: by patient_id.
 * Fallback: by device_id (for rows inserted before migration 007 ran).
 */
export async function getVitals(
  patientId: string,
  limit = 100,
): Promise<VitalUpdate[]> {
  const SELECT = 'id, patient_id, device_id, ts, pulse, blood_oxygen, temperature, overall_status';

  // Primary: rows with patient_id populated (after migration 007)
  const { data, error } = await supabase
    .from('vitals_readings')
    .select(SELECT)
    .eq('patient_id', Number(patientId))
    .order('ts', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);

  if (data && data.length > 0) {
    return (data as DbVitalReading[]).map(toVitalUpdate).reverse();
  }

  // Fallback: look up by device assignment (rows with patient_id still NULL)
  const deviceId = await getDeviceIdForPatient(patientId);
  if (!deviceId) return [];

  const { data: devData, error: devErr } = await supabase
    .from('vitals_readings')
    .select(SELECT)
    .eq('device_id', deviceId)
    .order('ts', { ascending: false })
    .limit(limit);

  if (devErr) throw new Error(devErr.message);

  return ((devData ?? []) as DbVitalReading[])
    .map((row) => ({ ...toVitalUpdate(row), patientId }))
    .reverse();
}

/**
 * Fetch the single most recent vital reading for a patient.
 * Returns null if the patient has no readings yet.
 * Falls back to device-based lookup if patient_id is not populated.
 */
export async function getLatestVital(patientId: string): Promise<VitalUpdate | null> {
  const SELECT = 'id, patient_id, device_id, ts, pulse, blood_oxygen, temperature, overall_status';

  const { data } = await supabase
    .from('vitals_readings')
    .select(SELECT)
    .eq('patient_id', Number(patientId))
    .order('ts', { ascending: false })
    .limit(1)
    .single();

  if (data) return toVitalUpdate(data as DbVitalReading);

  // Fallback via device
  const deviceId = await getDeviceIdForPatient(patientId);
  if (!deviceId) return null;

  const { data: devData } = await supabase
    .from('vitals_readings')
    .select(SELECT)
    .eq('device_id', deviceId)
    .order('ts', { ascending: false })
    .limit(1)
    .single();

  if (!devData) return null;
  return { ...toVitalUpdate(devData as DbVitalReading), patientId };
}
