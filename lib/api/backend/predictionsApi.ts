import { apiFetch } from '@/lib/api/backend/http';
import type { PatientRisk } from '@/lib/types/risk';

/**
 * Fetch the latest mlp_risk (current) and lstm_risk (future) predictions
 * for one or more patients. The backend resolves the patient→device mapping.
 */
export async function getPredictions(patientIds: string[]): Promise<PatientRisk[]> {
  if (patientIds.length === 0) return [];
  const params = new URLSearchParams({ patientIds: patientIds.join(',') });
  return apiFetch<PatientRisk[]>(`/predictions?${params}`);
}
