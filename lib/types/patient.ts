export interface Patient {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  condition: string;
  status: 'critical' | 'warning' | 'normal';
  assignedDoctor?: string;
  assignedDoctorName?: string;
  admissionDate: string;
  roomNumber?: string;
  contactNumber?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  devices: string[]; // Array of device IDs
  lastUpdated: string;
}

export interface PatientSummary {
  total: number;
  critical: number;
  warning: number;
  normal: number;
}
