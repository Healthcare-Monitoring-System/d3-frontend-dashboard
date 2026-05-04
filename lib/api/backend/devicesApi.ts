import { apiFetch } from './http';
import type { Device } from '@/lib/types/device';

export async function getDevices(): Promise<Device[]> {
  return apiFetch<Device[]>('/devices');
}

export async function getDevice(deviceId: string): Promise<Device | null> {
  try {
    return await apiFetch<Device>(`/devices/${deviceId}`);
  } catch (err) {
    if ((err as Error).message?.includes('404')) return null;
    throw err;
  }
}

export async function updateDevice(
  deviceId: string,
  updates: { connectionStatus?: 'connected' | 'disconnected'; batteryLevel?: number; label?: string },
): Promise<Device> {
  return apiFetch<Device>(`/devices/${deviceId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function registerDevice(
  deviceId: string,
  deviceType?: string,
  patientId?: string,
): Promise<Device> {
  return apiFetch<Device>('/devices', {
    method: 'POST',
    body: JSON.stringify({ deviceId, deviceType, patientId }),
  });
}

export async function assignDevice(deviceId: string, patientId: string): Promise<Device> {
  return apiFetch<Device>(`/devices/${deviceId}/assign`, {
    method: 'POST',
    body: JSON.stringify({ patientId }),
  });
}

export async function unassignDevice(deviceId: string): Promise<Device> {
  return apiFetch<Device>(`/devices/${deviceId}/assign`, { method: 'DELETE' });
}

export async function removeDevice(deviceId: string): Promise<void> {
  await apiFetch<void>(`/devices/${deviceId}`, { method: 'DELETE' });
}
