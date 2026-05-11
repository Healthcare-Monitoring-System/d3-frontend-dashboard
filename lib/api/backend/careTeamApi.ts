import { apiFetch } from './http';

export interface CareTeamMember {
  id:           string;
  doctorId:     string;
  doctorName:   string;
  email:        string | null;
  avatarUrl:    string | null;
  relationship: 'primary' | 'consulting' | 'covering';
  createdAt:    string;
}

/**
 * Get all care team members for a patient
 * @param patientId - Patient ID
 * @returns Array of care team members
 */
export async function getCareTeam(patientId: string): Promise<CareTeamMember[]> {
  try {
    return await apiFetch<CareTeamMember[]>(`/patients/${patientId}/care-team`);
  } catch (err) {
    console.error(`Failed to fetch care team for patient ${patientId}:`, err);
    throw err;
  }
}

/**
 * Add a doctor to a patient's care team
 * @param patientId - Patient ID
 * @param doctorId - Doctor ID
 * @param relationship - Type of relationship (primary, consulting, covering)
 * @returns Created care team member
 */
export async function addCareTeamMember(
  patientId: string,
  doctorId: string,
  relationship: 'primary' | 'consulting' | 'covering' = 'primary',
): Promise<CareTeamMember> {
  try {
    return await apiFetch<CareTeamMember>(`/patients/${patientId}/care-team`, {
      method: 'POST',
      body: JSON.stringify({ doctorId, relationship }),
    });
  } catch (err) {
    console.error(`Failed to add care team member to patient ${patientId}:`, err);
    throw err;
  }
}

/**
 * Remove a doctor from a patient's care team
 * @param patientId - Patient ID
 * @param doctorId - Doctor ID
 */
export async function removeCareTeamMember(
  patientId: string,
  doctorId: string,
): Promise<void> {
  try {
    await apiFetch(`/patients/${patientId}/care-team/${doctorId}`, { method: 'DELETE' });
  } catch (err) {
    console.error(`Failed to remove care team member from patient ${patientId}:`, err);
    throw err;
  }
}

/**
 * Update a care team member's relationship type
 * @param patientId - Patient ID
 * @param doctorId - Doctor ID
 * @param relationship - New relationship type
 * @returns Updated care team member
 */
export async function updateCareTeamMember(
  patientId: string,
  doctorId: string,
  relationship: 'primary' | 'consulting' | 'covering',
): Promise<CareTeamMember> {
  try {
    return await apiFetch<CareTeamMember>(`/patients/${patientId}/care-team/${doctorId}`, {
      method: 'PUT',
      body: JSON.stringify({ relationship }),
    });
  } catch (err) {
    console.error(`Failed to update care team member for patient ${patientId}:`, err);
    throw err;
  }
}
