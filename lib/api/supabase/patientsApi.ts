import { supabase } from '@/lib/supabase';
import type { Patient } from '@/lib/types/patient';

// ── helpers ────────────────────────────────────────────────────────────────

function ageFromDOB(dob: string | null): number {
  if (!dob) return 0;
  const diff = Date.now() - new Date(dob).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
}

function toStatus(raw: string | null): 'critical' | 'warning' | 'normal' {
  if (raw === 'critical') return 'critical';
  if (raw === 'warning') return 'warning';
  return 'normal';
}

// ── types (raw DB rows) ────────────────────────────────────────────────────

interface DbPatient {
  id: number;
  full_name: string;
  date_of_birth: string | null;
  gender: string;
  notes: string | null;
  contact_number: string | null;
  email: string | null;
  created_at: string;
  updated_at: string;
  care_team: Array<{
    doctors: { id: number; display_name: string } | null;
  }>;
  patient_device_assignments: Array<{ device_id: string; valid_to: string | null }>;
}

interface DbLatestVital {
  patient_id: number;
  overall_status: string | null;
}

// ── public API ─────────────────────────────────────────────────────────────

/**
 * Fetch all patients with their assigned doctor (via care_team) and active
 * device list (via patient_device_assignments).
 * Status is derived from the most recent vitals_readings row.
 */
export async function getPatients(): Promise<Patient[]> {
  const [patientsResult, vitalsResult] = await Promise.all([
    supabase.from('patients').select(`
      id,
      full_name,
      date_of_birth,
      gender,
      notes,
      contact_number,
      email,
      created_at,
      updated_at,
      care_team(
        doctors(id, display_name)
      ),
      patient_device_assignments(device_id, valid_to)
    `),
    supabase
      .from('vitals_readings')
      .select('patient_id, overall_status, ts')
      .order('ts', { ascending: false }),
  ]);

  if (patientsResult.error) throw new Error(patientsResult.error.message);
  if (vitalsResult.error) throw new Error(vitalsResult.error.message);

  // Build a map of patientId → latest overall_status
  const latestStatusMap = new Map<number, string>();
  for (const row of (vitalsResult.data as DbLatestVital[])) {
    if (!latestStatusMap.has(row.patient_id)) {
      latestStatusMap.set(row.patient_id, row.overall_status ?? 'normal');
    }
  }

  return (patientsResult.data as unknown as DbPatient[]).map((p) => {
    const doctor = p.care_team?.[0]?.doctors ?? null;
    const activeDevices = (p.patient_device_assignments ?? [])
      .filter((a) => a.valid_to === null)
      .map((a) => a.device_id);

    return {
      id: String(p.id),
      name: p.full_name,
      email: p.email ?? '',
      age: ageFromDOB(p.date_of_birth),
      gender: (p.gender as Patient['gender']) ?? 'other',
      condition: p.notes ?? '',
      status: toStatus(latestStatusMap.get(p.id) ?? null),
      assignedDoctor: doctor ? String(doctor.id) : undefined,
      assignedDoctorName: doctor?.display_name ?? undefined,
      contactNumber: p.contact_number ?? undefined,
      devices: activeDevices,
      lastUpdated: p.updated_at,
    };
  });
}

/**
 * Fetch a single patient by ID.
 */
export async function getPatient(id: string): Promise<Patient | null> {
  const { data, error } = await supabase
    .from('patients')
    .select(`
      id,
      full_name,
      date_of_birth,
      gender,
      notes,
      contact_number,
      email,
      created_at,
      updated_at,
      care_team(
        doctors(id, display_name)
      ),
      patient_device_assignments(device_id, valid_to),
      vitals_readings(overall_status, ts)
    `)
    .eq('id', Number(id))
    .order('ts', { ascending: false, referencedTable: 'vitals_readings' })
    .limit(1, { referencedTable: 'vitals_readings' })
    .single();

  if (error) return null;

  const p = data as unknown as DbPatient & { vitals_readings: Array<{ overall_status: string | null }> };
  const doctor = p.care_team?.[0]?.doctors ?? null;
  const activeDevices = (p.patient_device_assignments ?? [])
    .filter((a) => a.valid_to === null)
    .map((a) => a.device_id);

  return {
    id: String(p.id),
    name: p.full_name,
    email: p.email ?? '',
    age: ageFromDOB(p.date_of_birth),
    gender: (p.gender as Patient['gender']) ?? 'other',
    condition: p.notes ?? '',
    status: toStatus(p.vitals_readings?.[0]?.overall_status ?? null),
    assignedDoctor: doctor ? String(doctor.id) : undefined,
    assignedDoctorName: doctor?.display_name ?? undefined,
    contactNumber: p.contact_number ?? undefined,
    devices: activeDevices,
    lastUpdated: p.updated_at,
  };
}
