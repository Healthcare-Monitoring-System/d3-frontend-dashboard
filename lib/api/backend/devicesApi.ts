import { apiFetch } from './http';
import type { Device } from '@/lib/types/device';

export async function getDevices(organizationId?: string): Promise<Device[]> {
  const url = organizationId ? `/devices?organizationId=${organizationId}` : '/devices';
  return apiFetch<Device[]>(url);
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

export async function getDeviceTypes(): Promise<string[]> {
  return apiFetch<string[]>('/devices/types');
}

export async function registerDevice(
  deviceType?: string,
  patientId?: string,
  options?: { label?: string; organizationId?: string },
): Promise<Device> {
  return apiFetch<Device>('/devices', {
    method: 'POST',
    body: JSON.stringify({
      deviceType,
      patientId,
      label: options?.label,
      organizationId: options?.organizationId,
    }),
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
