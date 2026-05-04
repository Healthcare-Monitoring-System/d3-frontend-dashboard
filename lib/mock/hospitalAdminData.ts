export type HospitalStatus = 'active' | 'inactive';
export type PatientStatus = 'normal' | 'warning' | 'critical';
export type DeviceStatus = 'online' | 'offline';
export type AlertSeverity = 'critical' | 'warning' | 'normal';

export interface HospitalDoctor {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  status: HospitalStatus;
  assignedPatientsCount: number;
  hospitalId: string;
}

export interface HospitalPatient {
  id: string;
  patientId: string;
  name: string;
  doctorId?: string;
  doctorName?: string;
  deviceId?: string;
  status: PatientStatus;
  lastReadingTime: string;
  hospitalId: string;
}

export interface HospitalAssignment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  hospitalName: string;
  assignedDate: string;
  status: 'active' | 'pending';
  hospitalId: string;
}

export interface HospitalDevice {
  id: string;
  patientName: string;
  doctorName: string;
  status: DeviceStatus;
  batteryPercentage?: number;
  lastSeen: string;
  latestReadingSummary: string;
  hospitalId: string;
}

export interface HospitalAlert {
  id: string;
  patientName: string;
  doctorName: string;
  deviceId: string;
  severity: AlertSeverity;
  reason: string;
  time: string;
  acknowledged: boolean;
  hospitalId: string;
}

const HOSPITAL_NAMES: Record<string, string> = {
  '1': 'Demo General Hospital',
  '2': 'Northwell Medical Center',
};

const doctors: HospitalDoctor[] = [
  {
    id: 'd-101',
    name: 'Dr. Priya Raman',
    email: 'priya.raman@demo.com',
    phone: '+91 98765 42110',
    specialization: 'Cardiology',
    status: 'active',
    assignedPatientsCount: 5,
    hospitalId: '1',
  },
  {
    id: 'd-102',
    name: 'Dr. Karthik Menon',
    email: 'karthik.menon@demo.com',
    phone: '+91 98765 42111',
    specialization: 'Pulmonology',
    status: 'active',
    assignedPatientsCount: 4,
    hospitalId: '1',
  },
  {
    id: 'd-103',
    name: 'Dr. Ananya Devi',
    email: 'ananya.devi@demo.com',
    phone: '+91 98765 42112',
    specialization: 'Neurology',
    status: 'inactive',
    assignedPatientsCount: 2,
    hospitalId: '1',
  },
  {
    id: 'd-201',
    name: 'Dr. Omar Khaleel',
    email: 'omar.khaleel@northwell.com',
    phone: '+1 212 555 1101',
    specialization: 'Internal Medicine',
    status: 'active',
    assignedPatientsCount: 6,
    hospitalId: '2',
  },
];

const patients: HospitalPatient[] = [
  {
    id: 'p-501',
    patientId: 'PT-501',
    name: 'Rahul S',
    doctorId: 'd-101',
    doctorName: 'Dr. Priya Raman',
    deviceId: 'DEV-1001',
    status: 'warning',
    lastReadingTime: '2026-05-04T09:18:00Z',
    hospitalId: '1',
  },
  {
    id: 'p-502',
    patientId: 'PT-502',
    name: 'Meena R',
    doctorId: 'd-102',
    doctorName: 'Dr. Karthik Menon',
    deviceId: 'DEV-1002',
    status: 'normal',
    lastReadingTime: '2026-05-04T09:12:00Z',
    hospitalId: '1',
  },
  {
    id: 'p-503',
    patientId: 'PT-503',
    name: 'Vikram N',
    doctorId: 'd-101',
    doctorName: 'Dr. Priya Raman',
    deviceId: 'DEV-1003',
    status: 'critical',
    lastReadingTime: '2026-05-04T09:23:00Z',
    hospitalId: '1',
  },
  {
    id: 'p-504',
    patientId: 'PT-504',
    name: 'Lakshmi P',
    deviceId: 'DEV-1004',
    status: 'warning',
    lastReadingTime: '2026-05-04T08:55:00Z',
    hospitalId: '1',
  },
  {
    id: 'p-601',
    patientId: 'PT-601',
    name: 'Andrew Cole',
    doctorId: 'd-201',
    doctorName: 'Dr. Omar Khaleel',
    deviceId: 'DEV-2001',
    status: 'normal',
    lastReadingTime: '2026-05-04T09:03:00Z',
    hospitalId: '2',
  },
];

const assignments: HospitalAssignment[] = [
  {
    id: 'a-9001',
    patientId: 'p-501',
    patientName: 'Rahul S',
    doctorId: 'd-101',
    doctorName: 'Dr. Priya Raman',
    hospitalName: HOSPITAL_NAMES['1'],
    assignedDate: '2026-05-02',
    status: 'active',
    hospitalId: '1',
  },
  {
    id: 'a-9002',
    patientId: 'p-502',
    patientName: 'Meena R',
    doctorId: 'd-102',
    doctorName: 'Dr. Karthik Menon',
    hospitalName: HOSPITAL_NAMES['1'],
    assignedDate: '2026-05-01',
    status: 'active',
    hospitalId: '1',
  },
  {
    id: 'a-9003',
    patientId: 'p-503',
    patientName: 'Vikram N',
    doctorId: 'd-101',
    doctorName: 'Dr. Priya Raman',
    hospitalName: HOSPITAL_NAMES['1'],
    assignedDate: '2026-05-03',
    status: 'active',
    hospitalId: '1',
  },
  {
    id: 'a-9901',
    patientId: 'p-601',
    patientName: 'Andrew Cole',
    doctorId: 'd-201',
    doctorName: 'Dr. Omar Khaleel',
    hospitalName: HOSPITAL_NAMES['2'],
    assignedDate: '2026-05-01',
    status: 'active',
    hospitalId: '2',
  },
];

const devices: HospitalDevice[] = [
  {
    id: 'DEV-1001',
    patientName: 'Rahul S',
    doctorName: 'Dr. Priya Raman',
    status: 'online',
    batteryPercentage: 82,
    lastSeen: '2 min ago',
    latestReadingSummary: 'HR 104 bpm, SpO2 95%',
    hospitalId: '1',
  },
  {
    id: 'DEV-1002',
    patientName: 'Meena R',
    doctorName: 'Dr. Karthik Menon',
    status: 'online',
    batteryPercentage: 66,
    lastSeen: '4 min ago',
    latestReadingSummary: 'HR 80 bpm, SpO2 98%',
    hospitalId: '1',
  },
  {
    id: 'DEV-1003',
    patientName: 'Vikram N',
    doctorName: 'Dr. Priya Raman',
    status: 'offline',
    batteryPercentage: 19,
    lastSeen: '37 min ago',
    latestReadingSummary: 'Temp 39.1 C, BP 148/95',
    hospitalId: '1',
  },
  {
    id: 'DEV-2001',
    patientName: 'Andrew Cole',
    doctorName: 'Dr. Omar Khaleel',
    status: 'online',
    batteryPercentage: 73,
    lastSeen: '1 min ago',
    latestReadingSummary: 'HR 78 bpm, SpO2 98%',
    hospitalId: '2',
  },
];

const alerts: HospitalAlert[] = [
  {
    id: 'AL-7301',
    patientName: 'Vikram N',
    doctorName: 'Dr. Priya Raman',
    deviceId: 'DEV-1003',
    severity: 'critical',
    reason: 'Temperature spike above 39 C',
    time: '2026-05-04T09:20:00Z',
    acknowledged: false,
    hospitalId: '1',
  },
  {
    id: 'AL-7302',
    patientName: 'Rahul S',
    doctorName: 'Dr. Priya Raman',
    deviceId: 'DEV-1001',
    severity: 'warning',
    reason: 'Heart rate elevated for 8 minutes',
    time: '2026-05-04T08:59:00Z',
    acknowledged: true,
    hospitalId: '1',
  },
  {
    id: 'AL-7303',
    patientName: 'Meena R',
    doctorName: 'Dr. Karthik Menon',
    deviceId: 'DEV-1002',
    severity: 'normal',
    reason: 'Vitals returned to baseline',
    time: '2026-05-03T16:40:00Z',
    acknowledged: true,
    hospitalId: '1',
  },
  {
    id: 'AL-8101',
    patientName: 'Andrew Cole',
    doctorName: 'Dr. Omar Khaleel',
    deviceId: 'DEV-2001',
    severity: 'warning',
    reason: 'Temporary SpO2 dip detected',
    time: '2026-05-04T08:47:00Z',
    acknowledged: false,
    hospitalId: '2',
  },
];

const weeklyAlerts: Record<string, { day: string; alerts: number }[]> = {
  '1': [
    { day: 'Mon', alerts: 2 },
    { day: 'Tue', alerts: 4 },
    { day: 'Wed', alerts: 3 },
    { day: 'Thu', alerts: 5 },
    { day: 'Fri', alerts: 2 },
    { day: 'Sat', alerts: 6 },
    { day: 'Sun', alerts: 4 },
  ],
  '2': [
    { day: 'Mon', alerts: 1 },
    { day: 'Tue', alerts: 2 },
    { day: 'Wed', alerts: 1 },
    { day: 'Thu', alerts: 3 },
    { day: 'Fri', alerts: 1 },
    { day: 'Sat', alerts: 2 },
    { day: 'Sun', alerts: 2 },
  ],
};

export function getHospitalName(hospitalId: string): string {
  return HOSPITAL_NAMES[hospitalId] ?? `Hospital ${hospitalId}`;
}

export function getHospitalAdminData(hospitalId: string) {
  const hospitalDoctors = doctors.filter((doctor) => doctor.hospitalId === hospitalId);
  const hospitalPatients = patients.filter((patient) => patient.hospitalId === hospitalId);
  const hospitalDevices = devices.filter((device) => device.hospitalId === hospitalId);
  const hospitalAlerts = alerts.filter((alert) => alert.hospitalId === hospitalId);
  const hospitalAssignments = assignments.filter((assignment) => assignment.hospitalId === hospitalId);

  const criticalAlerts = hospitalAlerts.filter((alert) => alert.severity === 'critical' && !alert.acknowledged).length;
  const unassignedPatients = hospitalPatients.filter((patient) => !patient.doctorId).length;
  const onlineDevices = hospitalDevices.filter((device) => device.status === 'online').length;

  return {
    hospitalId,
    hospitalName: getHospitalName(hospitalId),
    doctors: hospitalDoctors,
    patients: hospitalPatients,
    devices: hospitalDevices,
    alerts: hospitalAlerts,
    assignments: hospitalAssignments,
    weeklyAlertActivity: weeklyAlerts[hospitalId] ?? weeklyAlerts['1'],
    summary: {
      totalDoctors: hospitalDoctors.length,
      totalPatients: hospitalPatients.length,
      devicesOnline: onlineDevices,
      totalDevices: hospitalDevices.length,
      criticalAlerts,
      unassignedPatients,
    },
  };
}
