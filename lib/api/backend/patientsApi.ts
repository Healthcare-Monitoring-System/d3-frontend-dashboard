import { apiFetch } from './http';
import type { Patient } from '@/lib/types/patient';

// The backend returns a shape compatible with our existing Patient type.
// Extra fields from the new schema are carried through for pages that need them.

export async function getPatients(): Promise<Patient[]> {
  return apiFetch<Patient[]>('/patients');
}

export async function getPatient(id: string): Promise<Patient | null> {
  try {
    return await apiFetch<Patient>(`/patients/${id}`);
  } catch (err) {
    if ((err as Error).message?.includes('404')) return null;
    throw err;
  }
}
