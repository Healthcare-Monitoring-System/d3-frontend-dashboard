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

/**
 * Register a new device. Optionally assigns it to a patient immediately.
 */
export async function registerDevice(
  deviceId: string,
  deviceType: string,
  patientId?: string,
): Promise<void> {
  const { error } = await supabase.from('devices').insert({
    device_id: deviceId,
    device_type: deviceType,
    label: deviceId,
    connection_status: 'disconnected',
  });
  if (error) throw new Error(error.message);

  if (patientId) {
    const { error: aErr } = await supabase.from('patient_device_assignments').insert({
      device_id: deviceId,
      patient_id: Number(patientId),
      valid_from: new Date().toISOString(),
      valid_to: null,
    });
    if (aErr) throw new Error(aErr.message);
  }
}

/**
 * Assign (or re-assign) a device to a patient.
 * Closes any existing open assignment for this device first.
 */
export async function assignDevice(deviceId: string, patientId: string): Promise<void> {
  const now = new Date().toISOString();
  // Close existing open assignment
  await supabase
    .from('patient_device_assignments')
    .update({ valid_to: now })
    .eq('device_id', deviceId)
    .is('valid_to', null);

  // Create new assignment
  const { error } = await supabase.from('patient_device_assignments').insert({
    device_id: deviceId,
    patient_id: Number(patientId),
    valid_from: now,
    valid_to: null,
  });
  if (error) throw new Error(error.message);
}

/**
 * Unassign a device from its current patient (closes the open assignment).
 */
export async function unassignDevice(deviceId: string): Promise<void> {
  const { error } = await supabase
    .from('patient_device_assignments')
    .update({ valid_to: new Date().toISOString() })
    .eq('device_id', deviceId)
    .is('valid_to', null);
  if (error) throw new Error(error.message);
}

/**
 * Remove (delete) a device record entirely.
 */
export async function removeDevice(deviceId: string): Promise<void> {
  const { error } = await supabase.from('devices').delete().eq('device_id', deviceId);
  if (error) throw new Error(error.message);
}
