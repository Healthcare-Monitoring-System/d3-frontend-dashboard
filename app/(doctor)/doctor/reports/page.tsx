'use client';

import { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { mockPatients } from '@/lib/api/mock/mockData';

const mockReports = [
  { id: 'RPT001', patient: 'John Doe', type: 'Weekly Summary', date: '2026-04-07', size: '2.4 MB' },
  { id: 'RPT002', patient: 'Mary Smith', type: 'Post-Surgery Review', date: '2026-04-09', size: '1.8 MB' },
  { id: 'RPT003', patient: 'Emily Davis', type: 'Monthly Report', date: '2026-04-01', size: '3.1 MB' },
];

export default function DoctorReportsPage() {
  const [selectedPatient, setSelectedPatient] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [includeCharts, setIncludeCharts] = useState(true);
  const [includeAlerts, setIncludeAlerts] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!selectedPatient) return;
    setIsGenerating(true);
    // Simulate PDF generation
    await new Promise((r) => setTimeout(r, 1500));
    setIsGenerating(false);
    alert('Report generated! (PDF download would start in production)');
  };

  return (
    <RoleLayout allowedRole="doctor">
      <DashboardShell title="Reports">
        <div className="space-y-6 max-w-5xl mx-auto">
          {/* Generate new report */}
          <Card>
            <h3 className="text-xl font-heading font-semibold text-text-primary mb-5">Generate New Report</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">Patient</label>
                <select
                  value={selectedPatient}
                  onChange={(e) => setSelectedPatient(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                >
                  <option value="">Select patient…</option>
                  {mockPatients.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-text-primary mb-1.5">From</label>
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-text-primary mb-1.5">To</label>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-4">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input type="checkbox" checked={includeCharts} onChange={(e) => setIncludeCharts(e.target.checked)} className="w-4 h-4 accent-sky-dark" />
                <span className="text-sm text-text-primary">Include Charts</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input type="checkbox" checked={includeAlerts} onChange={(e) => setIncludeAlerts(e.target.checked)} className="w-4 h-4 accent-sky-dark" />
                <span className="text-sm text-text-primary">Include Alerts</span>
              </label>
            </div>

            <div className="mt-5 flex justify-end">
              <Button
                variant="primary"
                onClick={handleGenerate}
                isLoading={isGenerating}
                disabled={!selectedPatient}
              >
                {isGenerating ? 'Generating…' : 'Generate PDF Report'}
              </Button>
            </div>
          </Card>

          {/* Previous reports */}
          <Card>
            <h3 className="text-xl font-heading font-semibold text-text-primary mb-4">Previous Reports</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-card-border bg-sky-pale">
                    <th className="px-4 py-3 text-left font-semibold text-text-primary">Patient</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden sm:table-cell">Type</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary">Date</th>
                    <th className="px-4 py-3 text-left font-semibold text-text-primary hidden md:table-cell">Size</th>
                    <th className="px-4 py-3 text-right font-semibold text-text-primary">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {mockReports.map((r) => (
                    <tr key={r.id} className="hover:bg-sky-pale transition-colors">
                      <td className="px-4 py-3 font-medium text-text-primary">{r.patient}</td>
                      <td className="px-4 py-3 text-text-muted hidden sm:table-cell">{r.type}</td>
                      <td className="px-4 py-3 text-text-muted">{r.date}</td>
                      <td className="px-4 py-3 text-text-muted hidden md:table-cell">{r.size}</td>
                      <td className="px-4 py-3 text-right">
                        <button className="text-sky-dark hover:text-navy text-sm font-medium transition-colors">
                          Download
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
