export interface Device {
  id: string;
  type: 'heart_rate' | 'spo2' | 'temperature' | 'blood_pressure' | 'multi_sensor';
  name: string;
  status: 'connected' | 'disconnected' | 'error';
  batteryLevel?: number; // 0-100
  signalStrength?: number; // 0-100
  lastSync?: string;
  assignedPatient?: string;
  firmware?: string;
}

export interface DeviceStatus {
  deviceId: string;
  status: 'connected' | 'disconnected' | 'error';
  lastSeen: number;
  batteryLevel?: number;
  signalStrength?: number;
}
