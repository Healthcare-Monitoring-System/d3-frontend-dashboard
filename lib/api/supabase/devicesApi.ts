import { supabase } from '@/lib/supabase';
import type { Device } from '@/lib/types/device';

// ── raw DB rows ────────────────────────────────────────────────────────────

interface DbDevice {
  device_id: string;
  label: string | null;
  hardware_model: string | null;
  firmware_version: string | null;
  battery_level: number | null;
  device_type: string | null;
  connection_status: string | null;
  updated_at: string;
  patient_device_assignments: Array<{
    patient_id: number;
    valid_to: string | null;
  }>;
}

// ── mapper ─────────────────────────────────────────────────────────────────

/**
 * Maps a raw DB device row to the Device domain type.
 */
function toDevice(row: DbDevice): Device {
  const activeAssignment = row.patient_device_assignments.find(
    (a) => a.valid_to === null,
  );

  return {
    id: row.device_id,
    type: (row.device_type as Device['type']) ?? 'multi_sensor',
    name: row.label ?? row.device_id,
    status: (row.connection_status as Device['status']) ?? (activeAssignment ? 'connected' : 'disconnected'),
    batteryLevel: row.battery_level ?? undefined,
    assignedPatient: activeAssignment ? String(activeAssignment.patient_id) : undefined,
    firmware: row.firmware_version ?? undefined,
    lastSync: row.updated_at,
  };
}

// ── public API ─────────────────────────────────────────────────────────────

/**
 * Fetch all registered devices with their current patient assignment.
 */
export async function getDevices(): Promise<Device[]> {
  const { data, error } = await supabase
    .from('devices')
    .select(`
      device_id,
      label,
      hardware_model,
      firmware_version,
      battery_level,
      device_type,
      connection_status,
      updated_at,
      patient_device_assignments(patient_id, valid_to)
    `)
    .order('device_id');

  if (error) throw new Error(error.message);

  return (data as DbDevice[]).map(toDevice);
}

/**
 * Fetch a single device by its device_id.
 * Returns null if not found.
 */
export async function getDevice(deviceId: string): Promise<Device | null> {
  const { data, error } = await supabase
    .from('devices')
    .select(`
      device_id,
      label,
      hardware_model,
      firmware_version,
      battery_level,
      device_type,
      connection_status,
      updated_at,
      patient_device_assignments(patient_id, valid_to)
    `)
    .eq('device_id', deviceId)
    .single();

  if (error) return null;

  return toDevice(data as DbDevice);
}
