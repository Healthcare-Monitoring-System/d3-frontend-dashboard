import { apiFetch } from './http';
import type { Doctor } from '@/lib/types/staff';

/**
 * Get all doctors/staff members
 * @returns Array of doctors
 */
export async function getDoctors(): Promise<Doctor[]> {
  try {
    return await apiFetch<Doctor[]>('/doctors');
  } catch (err) {
    console.error('Failed to fetch doctors:', err);
    throw err;
  }
}

/**
 * Get a specific doctor by ID
 * @param id - Doctor ID
 * @returns Doctor or null if not found
 */
export async function getDoctor(id: string): Promise<Doctor | null> {
  try {
    return await apiFetch<Doctor>(`/doctors/${id}`);
  } catch (err) {
    if ((err as any)?.status === 404) {
      console.warn(`Doctor ${id} not found`);
      return null;
    }
    console.error(`Failed to fetch doctor ${id}:`, err);
    throw err;
  }
}

/**
 * Get patients assigned to a specific doctor
 * @param doctorId - Doctor ID
 * @returns Array of patients
 */
export async function getDoctorPatients(doctorId: string): Promise<any[]> {
  try {
    return await apiFetch<any[]>(`/doctors/${doctorId}/patients`);
  } catch (err) {
    console.error(`Failed to fetch patients for doctor ${doctorId}:`, err);
    throw err;
  }
}

/**
 * Create a new doctor/staff member
 * @param data - Doctor data
 * @returns Created doctor
 */
export async function createDoctor(data: Partial<Doctor>): Promise<Doctor> {
  try {
    return await apiFetch<Doctor>('/doctors', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.error('Failed to create doctor:', err);
    throw err;
  }
}

/**
 * Update an existing doctor
 * @param id - Doctor ID
 * @param data - Updated doctor data
 * @returns Updated doctor
 */
export async function updateDoctor(id: string, data: Partial<Doctor>): Promise<Doctor> {
  try {
    return await apiFetch<Doctor>(`/doctors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.error(`Failed to update doctor ${id}:`, err);
    throw err;
  }
}

/**
 * Delete a doctor
 * @param id - Doctor ID
 */
export async function deleteDoctor(id: string): Promise<void> {
  try {
    await apiFetch<void>(`/doctors/${id}`, { method: 'DELETE' });
  } catch (err) {
    console.error(`Failed to delete doctor ${id}:`, err);
    throw err;
  }
}
