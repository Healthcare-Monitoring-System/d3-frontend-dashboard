import { apiFetch } from './http';
import type { Patient } from '@/lib/types/patient';

// The backend returns a shape compatible with our existing Patient type.
// Extra fields from the new schema are carried through for pages that need them.

/** Pass doctorId (doctor.doctor_id) OR userId (users.id) to scope to a doctor's care team.
 *  userId is used as fallback when domainId is not yet hydrated on the frontend. */
export async function getPatients(doctorId?: string, userId?: string): Promise<Patient[]> {
  const params = new URLSearchParams();
  if (doctorId) params.set('doctorId', doctorId);
  else if (userId) params.set('userId', userId);
  const qs = params.size ? `?${params.toString()}` : '';
  return apiFetch<Patient[]>(`/patients${qs}`);
}

export async function getPatient(id: string): Promise<Patient | null> {
  try {
    return await apiFetch<Patient>(`/patients/${id}`);
  } catch (err) {
    if ((err as Error).message?.includes('404')) return null;
    throw err;
  }
}
