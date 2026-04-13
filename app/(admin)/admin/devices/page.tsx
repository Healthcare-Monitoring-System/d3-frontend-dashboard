'use client';

import { useState, useMemo } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { mockDevices, mockPatients } from '@/lib/api/mock/mockData';
import type { Device } from '@/lib/types/device';
import { useDebounce } from '@/hooks/useDebounce';

type StatusFilter = 'all' | 'connected' | 'disconnected';
type TypeFilter   = 'all' | 'heart_rate' | 'spo2' | 'temperature' | 'multi_sensor' | 'motion';

const TYPE_LABELS: Record<string, string> = {
  heart_rate:   'Heart Rate',
  spo2:         'SpO2',
  temperature:  'Temperature',
  multi_sensor: 'Multi-Sensor',
  motion:       'Motion',
};

export default function AdminDevicesPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [typeFilter,   setTypeFilter]   = useState<TypeFilter>('all');
  const [search,       setSearch]       = useState('');
  const debouncedSearch = useDebounce(search);
  const [showRegister, setShowRegister] = useState(false);
  const [configDevice, setConfigDevice] = useState<Device | null>(null);
  const [removeDevice, setRemoveDevice] = useState<Device | null>(null);

  // Register form state
  const [regId,      setRegId]      = useState('');
  const [regType,    setRegType]    = useState<TypeFilter>('heart_rate');
  const [regPatient, setRegPatient] = useState('');

  // Config form: assign-to patient
  const [configPatient, setConfigPatient] = useState('');

  const filtered = useMemo(
    () =>
      mockDevices.filter((d) => {
        const matchSearch = d.id.toLowerCase().includes(debouncedSearch.toLowerCase()) || d.name.toLowerCase().includes(debouncedSearch.toLowerCase());
        const matchStatus = statusFilter === 'all' || d.status === statusFilter;
        const matchType   = typeFilter   === 'all' || d.type === typeFilter;
        return matchSearch && matchStatus && matchType;
      }),
    [debouncedSearch, statusFilter, typeFilter]
  );

  const getPatientName = (patientId?: string) =>
    patientId ? mockPatients.find((p) => p.id === patientId)?.name ?? patientId : '—';

  const uniqueTypes = Array.from(new Set(mockDevices.map((d) => d.type)));

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="Device Management">
        <div className="space-y-5 max-w-7xl mx-auto">
          {/* Controls */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="search"
                  placeholder="Search devices…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 h-10 rounded-xl border border-card-border bg-surface text-text-primary placeholder:text-text-muted text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                />
              </div>
              <Button variant="primary" size="sm" onClick={() => setShowRegister(true)}>+ Register Device</Button>
            </div>
            {/* Status filter */}
            <div className="flex flex-wrap gap-2 overflow-x-auto -mx-1 px-1">
              <div className="flex gap-1 bg-sky-pale rounded-xl p-1">
                {(['all', 'connected', 'disconnected'] as StatusFilter[]).map((s) => (
                  <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${statusFilter === s ? 'bg-surface text-navy shadow-sm' : 'text-text-muted hover:text-text-primary'}`}>
                    {s}
                  </button>
                ))}
              </div>
              <div className="flex gap-1 bg-sky-pale rounded-xl p-1">
                <button onClick={() => setTypeFilter('all')} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${typeFilter === 'all' ? 'bg-surface text-navy shadow-sm' : 'text-text-muted hover:text-text-primary'}`}>
                  All Types
                </button>
                {uniqueTypes.map((t) => (
                  <button key={t} onClick={() => setTypeFilter(t as TypeFilter)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${typeFilter === t ? 'bg-surface text-navy shadow-sm' : 'text-text-muted hover:text-text-primary'}`}>
                    {TYPE_LABELS[t] ?? t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-card-border bg-sky-pale">
                    <th className="px-4 py-3 text-left font-semibold text-text-primary">ID</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden sm:table-cell">Type</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary">Status</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden md:table-cell">Patient</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden lg:table-cell">Battery</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden lg:table-cell">Signal</th>
                    <th className="px-4 py-3 text-right font-semibold text-text-primary">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-text-muted text-sm">No devices match the current filters</td>
                    </tr>
                  ) : (
                    filtered.map((d) => (
                      <tr key={d.id} className="hover:bg-sky-pale transition-colors">
                        <td className="px-4 py-3 font-mono text-xs text-text-primary">{d.id}</td>
                        <td className="px-4 py-3 text-text-muted capitalize hidden sm:table-cell">{TYPE_LABELS[d.type] ?? d.type}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${d.status === 'connected' ? 'text-normal' : 'text-text-muted'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${d.status === 'connected' ? 'bg-normal animate-pulse' : 'bg-text-muted'}`} />
                            {d.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-text-muted hidden md:table-cell">{getPatientName(d.assignedPatient)}</td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <span className={`text-xs font-semibold ${(d.batteryLevel ?? 0) > 50 ? 'text-normal' : (d.batteryLevel ?? 0) > 20 ? 'text-warning' : 'text-critical'}`}>
                            {d.batteryLevel ?? 0}%
                          </span>
                        </td>
                        <td className="px-4 py-3 hidden lg:table-cell">
                          <span className="text-xs text-text-muted">{d.signalStrength ?? 0}%</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => { setConfigDevice(d); setConfigPatient(d.assignedPatient ?? ''); }}
                              className="text-xs text-sky-dark hover:text-navy font-medium transition-colors"
                            >
                              Configure
                            </button>
                            <button
                              onClick={() => setRemoveDevice(d)}
                              className="text-xs text-critical hover:text-critical/80 font-medium transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {filtered.length > 0 && (
              <p className="px-4 pt-3 text-xs text-text-muted border-t border-card-border">
                {filtered.length} of {mockDevices.length} devices shown
              </p>
            )}
          </Card>

          {/* Register device modal */}
          <Modal isOpen={showRegister} onClose={() => setShowRegister(false)} title="Register New Device" size="sm">
            <div className="space-y-4">
              <div>
                <label htmlFor="rd-id" className="block text-sm font-semibold text-text-primary mb-1.5">Device ID</label>
                <input id="rd-id" type="text" value={regId} onChange={(e) => setRegId(e.target.value)} placeholder="DEV-XXX" className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
              </div>
              <div>
                <label htmlFor="rd-type" className="block text-sm font-semibold text-text-primary mb-1.5">Device Type</label>
                <select id="rd-type" value={regType} onChange={(e) => setRegType(e.target.value as TypeFilter)} className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky">
                  {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="rd-patient" className="block text-sm font-semibold text-text-primary mb-1.5">Assign to Patient (Optional)</label>
                <select id="rd-patient" value={regPatient} onChange={(e) => setRegPatient(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky">
                  <option value="">None</option>
                  {mockPatients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="secondary" onClick={() => setShowRegister(false)}>Cancel</Button>
                <Button variant="primary" disabled={!regId} onClick={() => setShowRegister(false)}>Register</Button>
              </div>
            </div>
          </Modal>

          {/* Configure device modal */}
          <Modal isOpen={!!configDevice} onClose={() => setConfigDevice(null)} title={`Configure ${configDevice?.id}`} size="sm">
            {configDevice && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 p-3 bg-sky-pale rounded-xl text-sm">
                  <div><span className="text-text-muted">Type</span><p className="font-medium text-text-primary capitalize">{TYPE_LABELS[configDevice.type] ?? configDevice.type}</p></div>
                  <div><span className="text-text-muted">Firmware</span><p className="font-medium text-text-primary">{configDevice.firmware}</p></div>
                  <div><span className="text-text-muted">Battery</span><p className={`font-medium ${(configDevice.batteryLevel ?? 0) > 50 ? 'text-normal' : (configDevice.batteryLevel ?? 0) > 20 ? 'text-warning' : 'text-critical'}`}>{configDevice.batteryLevel}%</p></div>
                  <div><span className="text-text-muted">Signal</span><p className="font-medium text-text-primary">{configDevice.signalStrength}%</p></div>
                </div>
                <div>
                  <label htmlFor="cfg-patient" className="block text-sm font-semibold text-text-primary mb-1.5">Assigned Patient</label>
                  <select id="cfg-patient" value={configPatient} onChange={(e) => setConfigPatient(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky">
                    <option value="">Unassigned</option>
                    {mockPatients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="secondary" onClick={() => setConfigDevice(null)}>Cancel</Button>
                  <Button variant="primary" onClick={() => setConfigDevice(null)}>Save</Button>
                </div>
              </div>
            )}
          </Modal>

          {/* Remove confirmation modal */}
          <Modal isOpen={!!removeDevice} onClose={() => setRemoveDevice(null)} title="Remove Device" size="sm">
            <p className="text-text-muted mb-2">
              Remove <span className="font-semibold text-text-primary">{removeDevice?.id}</span>?
            </p>
            <p className="text-sm text-text-muted mb-5">This will unassign it from its patient and delete all associated records.</p>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setRemoveDevice(null)}>Cancel</Button>
              <Button variant="danger" onClick={() => setRemoveDevice(null)}>Remove</Button>
            </div>
          </Modal>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}


