export interface Patient {
  id: string;
  userId?: string | null;
  name: string;
  // New schema fields (from users join)
  firstName?: string;
  lastName?: string;
  email: string;
  age?: number;
  gender?: 'male' | 'female' | null;
  birthDay?: string | null;
  contactNo?: string | null;
  // Backward-compat alias
  contactNumber?: string;
  avatarUrl?: string | null;
  organizationId?: string | null;
  organizationName?: string | null;
  // Status / clinical
  condition: string;
  status: 'critical' | 'warning' | 'normal';
  overallStatus?: 'critical' | 'warning' | 'normal' | null;
  riskScore?: number | null;
  admittedAt?: string | null;
  dischargedAt?: string | null;
  // Assignments
  assignedDoctor?: string;
  assignedDoctorName?: string;
  assignedDoctors?: Array<{ id: string; name: string; relationship: string }>;
  /** True when the patient is currently assigned to exactly one doctor */
  isAssigned?: boolean;
  devices: string[];
  activeDeviceId?: string | null;
  lastUpdated?: string;
}

export interface PatientSummary {
  total: number;
  critical: number;
  warning: number;
  normal: number;
}
