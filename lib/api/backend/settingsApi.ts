import { apiFetch } from './http';

export interface AlertThresholds {
  hrCritical:   number;
  hrWarning:    number;
  spo2Critical: number;
  spo2Warning:  number;
  tempCritical: number;
  tempWarning:  number;
}

export async function getAlertThresholds(): Promise<AlertThresholds> {
  return apiFetch<AlertThresholds>('/settings/thresholds');
}

export async function saveAlertThresholds(thresholds: AlertThresholds): Promise<AlertThresholds> {
  return apiFetch<AlertThresholds>('/settings/thresholds', {
    method: 'PUT',
    body: JSON.stringify(thresholds),
  });
}
