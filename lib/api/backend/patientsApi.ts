import { apiFetch } from './http';
import type { Patient } from '@/lib/types/patient';

/**
 * Get all patients, optionally filtered by doctor
 * @param doctorId - Optional doctor ID to filter patients by assigned doctor
 * @returns Array of patients
 */
export async function getPatients(doctorId?: string): Promise<Patient[]> {
  const qs = doctorId ? `?doctorId=${encodeURIComponent(doctorId)}` : '';
  try {
    return await apiFetch<Patient[]>(`/patients${qs}`);
  } catch (err) {
    console.error('Failed to fetch patients:', err);
    throw err;
  }
}

/**
 * Get a single patient by ID
 * @param id - Patient ID
 * @returns Patient or null if not found
 */
export async function getPatient(id: string): Promise<Patient | null> {
  try {
    return await apiFetch<Patient>(`/patients/${id}`);
  } catch (err) {
    if ((err as any)?.status === 404) {
      console.warn(`Patient ${id} not found`);
      return null;
    }
    console.error(`Failed to fetch patient ${id}:`, err);
    throw err;
  }
}

/**
 * Create a new patient
 * @param data - Patient data
 * @returns Created patient
 */
export async function createPatient(data: Partial<Patient>): Promise<Patient> {
  try {
    return await apiFetch<Patient>('/patients', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.error('Failed to create patient:', err);
    throw err;
  }
}

/**
 * Update an existing patient
 * @param id - Patient ID
 * @param data - Updated patient data
 * @returns Updated patient
 */
export async function updatePatient(id: string, data: Partial<Patient>): Promise<Patient> {
  try {
    return await apiFetch<Patient>(`/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.error(`Failed to update patient ${id}:`, err);
    throw err;
  }
}

/**
 * Delete a patient
 * @param id - Patient ID
 */
export async function deletePatient(id: string): Promise<void> {
  try {
    await apiFetch<void>(`/patients/${id}`, { method: 'DELETE' });
  } catch (err) {
    console.error(`Failed to delete patient ${id}:`, err);
    throw err;
  }
}
