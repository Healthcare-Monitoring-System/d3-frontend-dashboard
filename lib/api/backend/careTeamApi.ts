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

export async function getCareTeam(patientId: string): Promise<CareTeamMember[]> {
  return apiFetch<CareTeamMember[]>(`/patients/${patientId}/care-team`);
}

export async function addCareTeamMember(
  patientId: string,
  doctorId: string,
  relationship: 'primary' | 'consulting' | 'covering' = 'primary',
): Promise<CareTeamMember> {
  return apiFetch<CareTeamMember>(`/patients/${patientId}/care-team`, {
    method: 'POST',
    body: JSON.stringify({ doctorId, relationship }),
  });
}

export async function removeCareTeamMember(
  patientId: string,
  doctorId: string,
): Promise<void> {
  await apiFetch(`/patients/${patientId}/care-team/${doctorId}`, { method: 'DELETE' });
}
