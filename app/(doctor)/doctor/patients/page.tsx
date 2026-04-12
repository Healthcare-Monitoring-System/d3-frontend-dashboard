'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PatientCard } from '@/components/medical/PatientCard';
import { mockPatients } from '@/lib/api/mock/mockData';
import { useDebounce } from '@/hooks/useDebounce';

type StatusFilter = 'all' | 'critical' | 'warning' | 'normal';

export default function DoctorPatientsPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [view, setView] = useState<'table' | 'cards'>('table');

  const filtered = useMemo(() => {
    return mockPatients.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        p.id.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchFilter = filter === 'all' || p.status === filter;
      return matchSearch && matchFilter;
    });
  }, [debouncedSearch, filter]);

  const filterCounts = useMemo(() => ({
    all: mockPatients.length,
    critical: mockPatients.filter((p) => p.status === 'critical').length,
    warning: mockPatients.filter((p) => p.status === 'warning').length,
    normal: mockPatients.filter((p) => p.status === 'normal').length,
  }), []);

  return (
    <RoleLayout allowedRole="doctor">
      <DashboardShell title="Patients">
        <div className="space-y-5 max-w-7xl mx-auto">
          {/* Search + filter row */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="search"
                placeholder="Search by name or ID…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 h-10 rounded-xl border border-card-border bg-surface text-text-primary placeholder:text-text-muted text-sm focus:outline-none focus:ring-2 focus:ring-sky"
              />
            </div>

            {/* Status filter tabs */}
            <div className="flex gap-1 bg-sky-pale rounded-xl p-1">
              {(['all', 'critical', 'warning', 'normal'] as StatusFilter[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${
                    filter === s
                      ? 'bg-surface text-navy shadow-sm'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  {s} <span className="text-xs opacity-70">({filterCounts[s]})</span>
                </button>
              ))}
            </div>

            {/* View toggle */}
            <div className="flex gap-1 bg-sky-pale rounded-xl p-1">
              <button
                onClick={() => setView('table')}
                className={`p-1.5 rounded-lg transition-colors ${view === 'table' ? 'bg-surface shadow-sm' : 'text-text-muted'}`}
                aria-label="Table view"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </button>
              <button
                onClick={() => setView('cards')}
                className={`p-1.5 rounded-lg transition-colors ${view === 'cards' ? 'bg-surface shadow-sm' : 'text-text-muted'}`}
                aria-label="Card view"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
            </div>
          </div>

          {filtered.length === 0 ? (
            <Card>
              <div className="py-12 text-center">
                <svg className="w-12 h-12 text-text-muted mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <p className="text-text-muted">No patients found matching your search.</p>
              </div>
            </Card>
          ) : view === 'cards' ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((p) => (
                <PatientCard
                  key={p.id}
                  patient={{
                    id: p.id,
                    name: p.name,
                    age: p.age,
                    status: p.status,
                    lastUpdate: p.lastUpdated,
                  }}
                  onClick={() => router.push(`/doctor/patients/${p.id}`)}
                />
              ))}
            </div>
          ) : (
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-card-border bg-sky-pale">
                      <th className="px-4 py-3 text-left font-semibold text-text-primary rounded-tl-xl">Name</th>
                      <th className="px-4 py-3 text-left font-semibold text-text-primary hidden sm:table-cell">ID</th>
                      <th className="px-4 py-3 text-left font-semibold text-text-primary hidden md:table-cell">Condition</th>
                      <th className="px-4 py-3 text-left font-semibold text-text-primary hidden lg:table-cell">Room</th>
                      <th className="px-4 py-3 text-left font-semibold text-text-primary">Status</th>
                      <th className="px-4 py-3 text-left font-semibold text-text-primary">Last Updated</th>
                      <th className="px-4 py-3 text-right font-semibold text-text-primary rounded-tr-xl">View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-card-border">
                    {filtered.map((p) => (
                      <tr
                        key={p.id}
                        className="hover:bg-sky-pale transition-colors cursor-pointer"
                        onClick={() => router.push(`/doctor/patients/${p.id}`)}
                      >
                        <td className="px-4 py-3 font-medium text-text-primary">{p.name}</td>
                        <td className="px-4 py-3 text-text-muted hidden sm:table-cell font-mono text-xs">{p.id}</td>
                        <td className="px-4 py-3 text-text-muted hidden md:table-cell">{p.condition}</td>
                        <td className="px-4 py-3 text-text-muted hidden lg:table-cell">{p.roomNumber}</td>
                        <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                        <td className="px-4 py-3 text-text-muted text-xs">
                          {new Date(p.lastUpdated).toLocaleTimeString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-xs font-medium text-sky-dark hover:text-navy">
                            View →
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
