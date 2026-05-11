'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Table, type Column } from '@/components/ui/Table';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/notifications/ToastProvider';
import { useDeviceStore } from '@/lib/stores/deviceStore';
import { usePatientStore } from '@/lib/stores/patientStore';
import { useAuthStore } from '@/lib/stores/authStore';
import { registerDevice, getDeviceTypes, assignDevice, unassignDevice, removeDevice as removeDeviceApi } from '@/lib/api/backend/devicesApi';
import type { Device } from '@/lib/types/device';
import { useDebounce } from '@/hooks/useDebounce';

type StatusFilter = 'all' | 'connected' | 'disconnected';

const TYPE_LABEL = (t: string) => t.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export default function HAdminDevicesPage() {
  const toast = useToast();
  const { user: authUser } = useAuthStore();
  const { devices: allDevices, fetchDevices } = useDeviceStore();
  const { patients, fetchPatients } = usePatientStore();
  const [deviceTypes, setDeviceTypes] = useState<string[]>(['multi_sensor', 'other']);

  useEffect(() => {
    fetchDevices();
    fetchPatients();
    getDeviceTypes().then(setDeviceTypes).catch(() => {});
  }, [fetchDevices, fetchPatients]);

  const orgId = authUser?.organizationId;

  const orgDevices = useMemo(
    () => (orgId ? allDevices.filter((d) => d.organizationId === orgId) : allDevices),
    [allDevices, orgId],
  );

  const orgPatients = useMemo(
    () => (orgId ? patients.filter((p) => p.organizationId === orgId) : patients),
    [patients, orgId],
  );

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [typeFilter,   setTypeFilter]   = useState<string>('all');
  const [search,       setSearch]       = useState('');
  const debouncedSearch                 = useDebounce(search);
  const [showRegister, setShowRegister] = useState(false);
  const [configDevice, setConfigDevice] = useState<Device | null>(null);
  const [removeDevice, setRemoveDevice] = useState<Device | null>(null);

  const [regType,    setRegType]    = useState('');
  const [regPatient, setRegPatient] = useState('');
  const [regLabel,   setRegLabel]   = useState('');
  const [configPatient, setConfigPatient] = useState('');

  const filtered = useMemo(
    () =>
      orgDevices.filter((d) => {
        const matchSearch = d.id.toLowerCase().includes(debouncedSearch.toLowerCase()) || d.name.toLowerCase().includes(debouncedSearch.toLowerCase());
        const matchStatus = statusFilter === 'all' || d.status === statusFilter;
        const matchType   = typeFilter   === 'all' || d.type === typeFilter;
        return matchSearch && matchStatus && matchType;
      }),
    [debouncedSearch, statusFilter, typeFilter, orgDevices],
  );

  const getPatientName = useCallback(
    (patientId?: string) => patientId ? orgPatients.find((p) => p.id === patientId)?.name ?? patientId : '—',
    [orgPatients],
  );

  const uniqueTypes = Array.from(new Set(orgDevices.map((d) => d.type)));

  const handleRegister = async () => {
    try {
      await registerDevice(regType || 'multi_sensor', regPatient || undefined, { label: regLabel || undefined, organizationId: orgId ?? undefined });
      await fetchDevices();
      setShowRegister(false);
      setRegType(''); setRegPatient(''); setRegLabel('');
      toast.success('Device registered', 'The device was registered and assigned to your organization.');
    } catch (err) {
      toast.error('Registration failed', err instanceof Error ? err.message : 'The device could not be registered. Try again.');
    }
  };

  const handleSaveConfig = async () => {
    if (!configDevice) return;
    try {
      if (configPatient) {
        await assignDevice(configDevice.id, configPatient);
      } else {
        await unassignDevice(configDevice.id);
      }
      await fetchDevices();
      setConfigDevice(null);
      setConfigPatient('');
      toast.success('Device updated', `${configDevice.id} was updated successfully.`);
    } catch (err) {
      toast.error('Update failed', err instanceof Error ? err.message : 'The device changes could not be saved. Try again.');
    }
  };

  const handleRemove = async () => {
    if (!removeDevice) return;
    try {
      await removeDeviceApi(removeDevice.id);
      await fetchDevices();
      setRemoveDevice(null);
      toast.success('Device removed', `${removeDevice.id} was removed successfully.`);
    } catch (err) {
      toast.error('Removal failed', err instanceof Error ? err.message : 'The device could not be removed. Try again.');
    }
  };

  const deviceColumns = useMemo<Column<(typeof filtered)[number]>[]>(
    () => [
      {
        key: 'id',
        header: 'Device',
        sortable: true,
        render: (device) => (
          <div className="space-y-1">
            <div className="font-mono text-xs font-semibold text-text-primary">{device.id}</div>
            <div className="text-xs text-text-muted sm:hidden">{TYPE_LABEL(device.type)}</div>
          </div>
        ),
      },
      {
        key: 'type',
        header: 'Type',
        sortable: true,
        className: 'hidden sm:table-cell',
        render: (device) => <span className="text-text-secondary">{TYPE_LABEL(device.type)}</span>,
      },
      {
        key: 'status',
        header: 'Status',
        sortable: true,
        render: (device) => (
          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${device.status === 'connected' ? 'text-normal' : 'text-text-muted'}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${device.status === 'connected' ? 'bg-normal animate-pulse' : 'bg-text-muted'}`} />
            {device.status}
          </span>
        ),
      },
      {
        key: 'assignedPatient',
        header: 'Patient',
        sortable: true,
        className: 'hidden md:table-cell',
        render: (device) => <span className="text-text-secondary">{getPatientName(device.assignedPatient)}</span>,
      },
      {
        key: 'batteryLevel',
        header: 'Battery',
        sortable: true,
        className: 'hidden lg:table-cell',
        render: (device) => (
          <span className={`text-xs font-semibold ${(device.batteryLevel ?? 0) > 50 ? 'text-normal' : (device.batteryLevel ?? 0) > 20 ? 'text-warning' : 'text-critical'}`}>
            {device.batteryLevel ?? 0}%
          </span>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        className: 'text-right',
        render: (device) => (
          <div className="flex justify-end gap-2">
            <button
              onClick={() => { setConfigDevice(device); setConfigPatient(device.assignedPatient ?? ''); }}
              className="text-xs font-medium text-sky-dark transition-colors hover:text-navy"
            >
              Configure
            </button>
            <button
              onClick={() => setRemoveDevice(device)}
              className="text-xs font-medium text-critical transition-colors hover:text-critical/80"
            >
              Remove
            </button>
          </div>
        ),
      },
    ],
    [getPatientName],
  );

  return (
    <RoleLayout allowedRole="h_admin">
      <DashboardShell title="Device Management" fallbackRole="h_admin">
        <div className="space-y-5 max-w-7xl mx-auto">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                type="search"
                placeholder="Search devices…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                }
                className="h-10"
                fullWidth
              />
              <Button variant="primary" size="sm" onClick={() => setShowRegister(true)}>+ Register Device</Button>
            </div>
            <div className="flex flex-wrap gap-2 overflow-x-auto -mx-1 px-1">
              <SegmentedControl<StatusFilter>
                ariaLabel="Device status filter"
                size="sm"
                value={statusFilter}
                onChange={setStatusFilter}
                options={[
                  { value: 'all', label: 'All' },
                  { value: 'connected', label: 'Connected' },
                  { value: 'disconnected', label: 'Disconnected' },
                ]}
              />
              <SegmentedControl<string>
                ariaLabel="Device type filter"
                size="sm"
                value={typeFilter}
                onChange={setTypeFilter}
                options={[
                  { value: 'all', label: 'All Types' },
                  ...uniqueTypes.map((type) => ({ value: type, label: TYPE_LABEL(type) })),
                ]}
              />
            </div>
          </div>

          <Card>
            <Table
              data={filtered}
              columns={deviceColumns}
              caption="Devices table showing device identity, type, status, patient assignment, battery, and actions."
            />
            {filtered.length > 0 && (
              <p className="px-4 pt-3 text-xs text-text-muted border-t border-card-border">
                {filtered.length} of {orgDevices.length} devices shown
              </p>
            )}
          </Card>

          {/* Register device modal */}
          <Modal isOpen={showRegister} onClose={() => setShowRegister(false)} title="Register New Device" size="sm">
            <div className="space-y-4">
              <div className="rounded-xl bg-sky-pale p-3 text-sm text-text-secondary">
                The device ID will be <span className="font-semibold">auto-generated</span> by the system. This device will be registered to your organization.
              </div>
              <Input id="rd-label" type="text" value={regLabel} onChange={(e) => setRegLabel(e.target.value)} placeholder="e.g. Ward 3 Sensor A" label="Label (Optional)" helperText="Friendly name shown in tables and dropdowns." fullWidth />
              <div className="space-y-1.5">
                <label htmlFor="rd-type" className="ui-label">Device Type</label>
                <select id="rd-type" value={regType} onChange={(e) => setRegType(e.target.value)} className="ui-input-base w-full px-4 text-sm">
                  {deviceTypes.map((t) => <option key={t} value={t}>{TYPE_LABEL(t)}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="rd-patient" className="ui-label">Assign to Patient (Optional)</label>
                <select id="rd-patient" value={regPatient} onChange={(e) => setRegPatient(e.target.value)} className="ui-input-base w-full px-4 text-sm">
                  <option value="">None</option>
                  {orgPatients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <p className="text-sm text-text-muted">You can assign the device later via Configure.</p>
              </div>
              <div className="flex justify-end gap-3 border-t border-card-border pt-4">
                <Button variant="secondary" onClick={() => setShowRegister(false)}>Cancel</Button>
                <Button variant="primary" onClick={handleRegister}>Register</Button>
              </div>
            </div>
          </Modal>

          {/* Configure device modal */}
          <Modal isOpen={!!configDevice} onClose={() => setConfigDevice(null)} title={`Configure ${configDevice?.id}`} size="sm">
            {configDevice && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 p-3 bg-sky-pale rounded-xl text-sm">
                  <div><span className="text-text-muted">Type</span><p className="font-medium text-text-primary capitalize">{TYPE_LABEL(configDevice.type)}</p></div>
                  <div><span className="text-text-muted">Firmware</span><p className="font-medium text-text-primary">{configDevice.firmware}</p></div>
                  <div><span className="text-text-muted">Battery</span><p className={`font-medium ${(configDevice.batteryLevel ?? 0) > 50 ? 'text-normal' : (configDevice.batteryLevel ?? 0) > 20 ? 'text-warning' : 'text-critical'}`}>{configDevice.batteryLevel}%</p></div>
                  <div><span className="text-text-muted">Signal</span><p className="font-medium text-text-primary">—</p></div>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="cfg-patient" className="ui-label">Assigned Patient</label>
                  <select id="cfg-patient" value={configPatient} onChange={(e) => setConfigPatient(e.target.value)} className="ui-input-base w-full px-4 text-sm">
                    <option value="">Unassigned</option>
                    {orgPatients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="flex justify-end gap-3 border-t border-card-border pt-4">
                  <Button variant="secondary" onClick={() => setConfigDevice(null)}>Cancel</Button>
                  <Button variant="primary" onClick={handleSaveConfig}>Save</Button>
                </div>
              </div>
            )}
          </Modal>

          {/* Remove confirmation modal */}
          <Modal isOpen={!!removeDevice} onClose={() => setRemoveDevice(null)} title="Remove Device" size="sm">
            <p className="text-text-muted mb-2">Remove <span className="font-semibold text-text-primary">{removeDevice?.id}</span>?</p>
            <p className="text-sm text-text-muted mb-5">This will unassign it from its patient and delete all associated records.</p>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setRemoveDevice(null)}>Cancel</Button>
              <Button variant="danger" onClick={handleRemove}>Remove</Button>
            </div>
          </Modal>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
