import { D1VitalData, VITAL_THRESHOLDS } from '@/lib/types/vital';
import { Patient } from '@/lib/types/patient';
import { Device } from '@/lib/types/device';
import { Doctor } from '@/lib/types/staff';

/**
 * Generate realistic vital reading matching D1 device format
 */
export const generateVitalReading = (patientId: string = 'P001'): D1VitalData & { patientId: string } => {
  // Generate values with some variation
  const pulseRate = Math.floor(Math.random() * 40 + 60); // 60-100 bpm (sometimes higher for variation)
  const spo2 = Math.floor(Math.random() * 8 + 92); // 92-100%
  const temperature = +(Math.random() * 2 + 36.5).toFixed(1); // 36.5-38.5°C
  
  return {
    patientId,
    timestamp: Date.now(),
    temperature,
    spo2,
    pulse_rate: pulseRate,
    motion_data: {
      acc: {
        x: +(Math.random() * 0.2 - 0.1).toFixed(3),
        y: +(Math.random() * 0.2 - 0.1).toFixed(3),
        z: +(9.81 + Math.random() * 0.1 - 0.05).toFixed(3),
      },
      gyro: {
        x: +(Math.random() * 0.2 - 0.1).toFixed(3),
        y: +(Math.random() * 0.2 - 0.1).toFixed(3),
        z: +(Math.random() * 0.2 - 0.1).toFixed(3),
      },
    },
  };
};

/**
 * Determine vital status based on thresholds
 */
export const getVitalStatus = (
  type: keyof typeof VITAL_THRESHOLDS,
  value: number
): 'normal' | 'warning' | 'critical' => {
  const thresholds = VITAL_THRESHOLDS[type] as {
    critical: { min?: number; max?: number };
    warning: { min?: number; max?: number };
  };
  
  if (thresholds.critical.min !== undefined && value < thresholds.critical.min) return 'critical';
  if (thresholds.critical.max !== undefined && value > thresholds.critical.max) return 'critical';
  if (thresholds.warning.min !== undefined && value < thresholds.warning.min) return 'warning';
  if (thresholds.warning.max !== undefined && value > thresholds.warning.max) return 'warning';
  
  return 'normal';
};

/**
 * Mock patients data
 */
export const mockPatients: Patient[] = [
  {
    id: 'P001',
    name: 'John Doe',
    email: 'john.doe@example.com',
    age: 45,
    gender: 'male',
    condition: 'Cardiac Monitoring',
    status: 'critical',
    assignedDoctor: 'D001',
    assignedDoctorName: 'Dr. Sarah Johnson',
    admissionDate: '2026-04-01',
    roomNumber: '301',
    contactNumber: '+1 234 567 8900',
    emergencyContact: {
      name: 'Jane Doe',
      phone: '+1 234 567 8901',
      relationship: 'Spouse',
    },
    devices: ['DEV001', 'DEV002', 'DEV003'],
    lastUpdated: new Date().toISOString(),
  },
  {
    id: 'P002',
    name: 'Mary Smith',
    email: 'mary.smith@example.com',
    age: 62,
    gender: 'female',
    condition: 'Post-Surgery Recovery',
    status: 'warning',
    assignedDoctor: 'D001',
    assignedDoctorName: 'Dr. Sarah Johnson',
    admissionDate: '2026-04-05',
    roomNumber: '305',
    contactNumber: '+1 234 567 8902',
    devices: ['DEV004', 'DEV005'],
    lastUpdated: new Date().toISOString(),
  },
  {
    id: 'P003',
    name: 'Robert Johnson',
    email: 'robert.j@example.com',
    age: 38,
    gender: 'male',
    condition: 'Respiratory Monitoring',
    status: 'normal',
    assignedDoctor: 'D002',
    assignedDoctorName: 'Dr. Michael Chen',
    admissionDate: '2026-04-08',
    roomNumber: '210',
    contactNumber: '+1 234 567 8903',
    devices: ['DEV006'],
    lastUpdated: new Date().toISOString(),
  },
  {
    id: 'P004',
    name: 'Emily Davis',
    email: 'emily.davis@example.com',
    age: 29,
    gender: 'female',
    condition: 'Diabetes Management',
    status: 'normal',
    assignedDoctor: 'D001',
    assignedDoctorName: 'Dr. Sarah Johnson',
    admissionDate: '2026-04-09',
    roomNumber: '412',
    contactNumber: '+1 234 567 8904',
    devices: ['DEV007', 'DEV008'],
    lastUpdated: new Date().toISOString(),
  },
];

/**
 * Mock devices data
 */
export const mockDevices: Device[] = [
  {
    id: 'DEV001',
    type: 'heart_rate',
    name: 'Heart Rate Monitor #001',
    status: 'connected',
    batteryLevel: 85,
    signalStrength: 92,
    lastSync: new Date().toISOString(),
    assignedPatient: 'P001',
    firmware: 'v2.1.4',
  },
  {
    id: 'DEV002',
    type: 'spo2',
    name: 'SpO2 Sensor #002',
    status: 'connected',
    batteryLevel: 72,
    signalStrength: 88,
    lastSync: new Date().toISOString(),
    assignedPatient: 'P001',
    firmware: 'v1.8.2',
  },
  {
    id: 'DEV003',
    type: 'temperature',
    name: 'Temperature Sensor #003',
    status: 'connected',
    batteryLevel: 91,
    signalStrength: 95,
    lastSync: new Date().toISOString(),
    assignedPatient: 'P001',
    firmware: 'v2.0.1',
  },
  {
    id: 'DEV004',
    type: 'multi_sensor',
    name: 'Multi-Sensor Device #004',
    status: 'connected',
    batteryLevel: 65,
    signalStrength: 78,
    lastSync: new Date().toISOString(),
    assignedPatient: 'P002',
    firmware: 'v3.2.0',
  },
  {
    id: 'DEV005',
    type: 'heart_rate',
    name: 'Heart Rate Monitor #005',
    status: 'disconnected',
    batteryLevel: 15,
    signalStrength: 0,
    lastSync: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 min ago
    assignedPatient: 'P002',
    firmware: 'v2.1.3',
  },
  {
    id: 'DEV006',
    type: 'spo2',
    name: 'SpO2 Sensor #006',
    status: 'connected',
    batteryLevel: 88,
    signalStrength: 90,
    lastSync: new Date().toISOString(),
    assignedPatient: 'P003',
    firmware: 'v1.8.2',
  },
  {
    id: 'DEV007',
    type: 'multi_sensor',
    name: 'Multi-Sensor Device #007',
    status: 'connected',
    batteryLevel: 94,
    signalStrength: 96,
    lastSync: new Date().toISOString(),
    assignedPatient: 'P004',
    firmware: 'v3.2.1',
  },
  {
    id: 'DEV008',
    type: 'temperature',
    name: 'Temperature Sensor #008',
    status: 'connected',
    batteryLevel: 78,
    signalStrength: 85,
    lastSync: new Date().toISOString(),
    assignedPatient: 'P004',
    firmware: 'v2.0.1',
  },
];

/**
 * Mock doctors data — single source of truth for all admin pages
 * @deprecated Use the Doctor type from @/lib/types/staff instead of MockDoctor
 */
export type MockDoctor = Doctor;

export const mockDoctors: MockDoctor[] = [
  {
    id: 'D001',
    name: 'Dr. Sarah Johnson',
    email: 'doctor@test.com',
    role: 'doctor',
    specialization: 'Cardiology',
    created: '2026-01-10',
  },
  {
    id: 'D002',
    name: 'Dr. Michael Chen',
    email: 'mchen@test.com',
    role: 'doctor',
    specialization: 'Neurology',
    created: '2026-02-05',
  },
];

/**
 * Generate historical vital data for charts
 */
export const generateHistoricalData = (
  patientId: string,
  hours: number = 24
): D1VitalData[] => {
  const data: D1VitalData[] = [];
  const now = Date.now();
  const interval = (hours * 60 * 60 * 1000) / 100; // 100 data points
  
  for (let i = 0; i < 100; i++) {
    data.push({
      ...generateVitalReading(patientId),
      timestamp: now - (100 - i) * interval,
    });
  }
  
  return data;
};

/**
 * Shared alert history — used by doctor history page and patient my-health page.
 * Timestamps are relative to now so they stay fresh across sessions.
 */
export const mockAlertHistory = [
  { id: 'a1', message: 'Heart rate exceeded 130 bpm',                     severity: 'critical' as const, timestamp: new Date(Date.now() - 2  * 24 * 60 * 60_000 - 14 * 60_000),       acknowledged: true },
  { id: 'a2', message: 'SpO2 dropped to 91% — supplemental O2 applied',   severity: 'critical' as const, timestamp: new Date(Date.now() - 3  * 24 * 60 * 60_000 - 6  * 60 * 60_000), acknowledged: true },
  { id: 'a3', message: 'Temperature 38.1 °C — possible early fever',       severity: 'warning'  as const, timestamp: new Date(Date.now() - 4  * 24 * 60 * 60_000 - 10 * 60 * 60_000), acknowledged: true },
  { id: 'a4', message: 'Heart rate elevated: 112 bpm',                     severity: 'warning'  as const, timestamp: new Date(Date.now() - 5  * 24 * 60 * 60_000 - 2  * 60 * 60_000), acknowledged: true },
  { id: 'a5', message: 'All vitals within normal range',                   severity: 'info'     as const, timestamp: new Date(Date.now() - 6  * 24 * 60 * 60_000 - 8  * 60 * 60_000), acknowledged: true },
];

/**
 * Shared mock reports — used by doctor reports page and patient history page.
 */
export const mockReports = [
  { id: 'r1', date: '2026-04-10', type: 'Weekly Summary',    generatedBy: 'Dr. Sarah Johnson', patientId: 'P001' },
  { id: 'r2', date: '2026-04-03', type: 'Cardiac Assessment', generatedBy: 'Dr. Sarah Johnson', patientId: 'P001' },
  { id: 'r3', date: '2026-03-27', type: 'Weekly Summary',    generatedBy: 'Dr. Sarah Johnson', patientId: 'P001' },
  { id: 'r4', date: '2026-03-20', type: 'Monthly Review',    generatedBy: 'Dr. Sarah Johnson', patientId: 'P001' },
];

/**
 * Shared audit log entries — used by admin audit-logs page.
 */
export const mockAuditLogs = [
  { id:  1, time: '2026-04-11 14:32', user: 'Admin User',        action: 'Delete User',       detail: 'Removed inactive patient P005',                level: 'warning'  },
  { id:  2, time: '2026-04-11 13:15', user: 'Dr. Sarah Johnson', action: 'View Patient',       detail: 'Accessed John Doe (P001) monitoring page',     level: 'info'     },
  { id:  3, time: '2026-04-11 12:00', user: 'Admin User',        action: 'Assign Device',      detail: 'DEV007 assigned to Emily Davis (P004)',         level: 'info'     },
  { id:  4, time: '2026-04-11 10:45', user: 'Dr. Michael Chen',  action: 'Generate Report',    detail: 'Weekly report for Robert Johnson (P003)',       level: 'info'     },
  { id:  5, time: '2026-04-10 16:20', user: 'Admin User',        action: 'Create User',        detail: 'New doctor account: Dr. Michael Chen',         level: 'info'     },
  { id:  6, time: '2026-04-10 09:10', user: 'Admin User',        action: 'Update Threshold',   detail: 'HR critical threshold changed to 130 bpm',     level: 'warning'  },
  { id:  7, time: '2026-04-09 11:30', user: 'Dr. Sarah Johnson', action: 'Update Patient',     detail: 'Updated notes for John Doe (P001)',             level: 'info'     },
  { id:  8, time: '2026-04-09 08:55', user: 'patient@test.com',  action: 'Login',              detail: 'Patient Mary Smith logged in',                  level: 'info'     },
  { id:  9, time: '2026-04-08 17:00', user: 'Admin User',        action: 'Delete User',        detail: 'Removed test account',                          level: 'warning'  },
  { id: 10, time: '2026-04-08 14:10', user: 'Dr. Michael Chen',  action: 'View Patient',       detail: 'Accessed Robert Johnson (P003) history page',   level: 'info'     },
  { id: 11, time: '2026-04-07 16:45', user: 'Admin User',        action: 'Assign Device',      detail: 'DEV005 assigned to Mary Smith (P002)',          level: 'info'     },
  { id: 12, time: '2026-04-07 10:00', user: 'Dr. Sarah Johnson', action: 'Generate Report',    detail: 'Monthly summary for Mary Smith (P002)',         level: 'info'     },
];
