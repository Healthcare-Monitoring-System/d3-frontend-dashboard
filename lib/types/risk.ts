export type RiskSeverity = 'normal' | 'warning' | 'critical';

export interface RiskInfo {
  riskLevel: number | null;
  riskScore: number | null;
  ts: string;
}

export interface PatientRisk {
  patientId: string;
  /** mlp_risk — current/present risk */
  currentRisk: RiskInfo | null;
  /** lstm_risk — future/predicted risk */
  futureRisk: RiskInfo | null;
}

/** Map integer risk_level → severity label. 0=normal, 1=warning, 2+=critical */
export function riskLevelToSeverity(level: number | null | undefined): RiskSeverity {
  if (level === null || level === undefined) return 'normal';
  if (level >= 2) return 'critical';
  if (level >= 1) return 'warning';
  return 'normal';
}

export function riskSeverityLabel(level: number | null | undefined): string {
  const s = riskLevelToSeverity(level);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
