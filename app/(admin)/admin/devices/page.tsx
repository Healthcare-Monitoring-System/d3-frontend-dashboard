'use client';

import { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { mockDevices, mockPatients } from '@/lib/api/mock/mockData';

type StatusFilter = 'all' | 'connected' | 'disconnected';

export default function AdminDevicesPage() {
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = mockDevices.filter((d) => {
    const matchSearch = d.id.toLowerCase().includes(search.toLowerCase()) || d.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || d.status === filter;
    return matchSearch && matchFilter;
  });

  const getPatientName = (patientId?: string) =>
    patientId ? mockPatients.find((p) => p.id === patientId)?.name ?? patientId : '—';

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="Device Management">
        <div className="space-y-5 max-w-7xl mx-auto">
          {/* Controls */}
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
            <div className="flex gap-1 bg-sky-pale rounded-xl p-1">
              {(['all', 'connected', 'disconnected'] as StatusFilter[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${filter === s ? 'bg-surface text-navy shadow-sm' : 'text-text-muted hover:text-text-primary'}`}
                >
                  {s}
                </button>
              ))}
            </div>
            <Button variant="primary" size="sm" onClick={() => setShowModal(true)}>+ Register Device</Button>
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
                    <th className="px-4 py-3 text-right font-semibold text-text-primary">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {filtered.map((d) => (
                    <tr key={d.id} className="hover:bg-sky-pale transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-text-primary">{d.id}</td>
                      <td className="px-4 py-3 text-text-muted capitalize hidden sm:table-cell">{d.type.replace('_', ' ')}</td>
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
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button className="text-xs text-sky-dark hover:text-navy font-medium">⚙ Configure</button>
                          <button className="text-xs text-critical hover:text-red-700 font-medium">Remove</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Modal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            title="Register New Device"
            size="sm"
          >
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">Device ID</label>
                <input type="text" placeholder="DEV-XXX" className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">Device Type</label>
                <select className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky">
                  <option value="heart_rate">Heart Rate Monitor</option>
                  <option value="spo2">SpO2 Sensor</option>
                  <option value="temperature">Temperature Sensor</option>
                  <option value="motion">Motion Sensor</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">Assign to Patient (Optional)</label>
                <select className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky">
                  <option value="">None</option>
                  {mockPatients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button variant="primary" onClick={() => setShowModal(false)}>Register</Button>
              </div>
            </div>
          </Modal>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
