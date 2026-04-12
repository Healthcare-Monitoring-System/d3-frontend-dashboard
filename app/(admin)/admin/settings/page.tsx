'use client';

import { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { VITAL_THRESHOLDS } from '@/lib/types/vital';

const DEFAULT_THRESHOLDS = {
  hrCritical:   VITAL_THRESHOLDS.pulse_rate.critical.max,    // 120
  hrWarning:    VITAL_THRESHOLDS.pulse_rate.warning.max,     // 100
  spo2Critical: VITAL_THRESHOLDS.spo2.critical.min,          // 90
  spo2Warning:  VITAL_THRESHOLDS.spo2.warning.min,           // 94
  tempCritical: VITAL_THRESHOLDS.temperature.critical.max,   // 39.0
  tempWarning:  VITAL_THRESHOLDS.temperature.warning.max,    // 38.0
};

export default function AdminSettingsPage() {
  const [thresholds, setThresholds] = useState(DEFAULT_THRESHOLDS);
  const [timezone, setTimezone] = useState('UTC');
  const [retention, setRetention] = useState(90);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const setField = (key: keyof typeof DEFAULT_THRESHOLDS) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setThresholds((prev) => ({ ...prev, [key]: Number(e.target.value) }));

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="System Settings">
        <div className="space-y-6 max-w-2xl mx-auto">
          {/* Alert thresholds */}
          <Card>
            <h3 className="text-xl font-heading font-semibold text-text-primary mb-5">Alert Thresholds</h3>
            <form onSubmit={handleSave} className="space-y-5">
              {/* Heart Rate */}
              <div>
                <h4 className="font-semibold text-text-primary mb-3">Heart Rate (bpm)</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm text-text-muted mb-1">Critical: above</label>
                    <input type="number" value={thresholds.hrCritical} onChange={setField('hrCritical')} className="w-full h-10 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
                  </div>
                  <div>
                    <label className="block text-sm text-text-muted mb-1">Warning: above</label>
                    <input type="number" value={thresholds.hrWarning} onChange={setField('hrWarning')} className="w-full h-10 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
                  </div>
                </div>
              </div>

              {/* SpO2 */}
              <div>
                <h4 className="font-semibold text-text-primary mb-3">SpO2 (%)</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm text-text-muted mb-1">Critical: below</label>
                    <input type="number" value={thresholds.spo2Critical} onChange={setField('spo2Critical')} className="w-full h-10 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
                  </div>
                  <div>
                    <label className="block text-sm text-text-muted mb-1">Warning: below</label>
                    <input type="number" value={thresholds.spo2Warning} onChange={setField('spo2Warning')} className="w-full h-10 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
                  </div>
                </div>
              </div>

              {/* Temperature */}
              <div>
                <h4 className="font-semibold text-text-primary mb-3">Temperature (°C)</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm text-text-muted mb-1">Critical: above</label>
                    <input type="number" step="0.1" value={thresholds.tempCritical} onChange={setField('tempCritical')} className="w-full h-10 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
                  </div>
                  <div>
                    <label className="block text-sm text-text-muted mb-1">Warning: above</label>
                    <input type="number" step="0.1" value={thresholds.tempWarning} onChange={setField('tempWarning')} className="w-full h-10 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky" />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-1 border-t border-card-border">
                <Button type="submit" variant="primary">Save Thresholds</Button>
                {saved && <span className="text-sm text-normal font-medium">✓ Saved</span>}
              </div>
            </form>
          </Card>

          {/* System preferences */}
          <Card>
            <h3 className="text-xl font-heading font-semibold text-text-primary mb-4">System Preferences</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">Default Timezone</label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                >
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern (ET)</option>
                  <option value="America/Chicago">Central (CT)</option>
                  <option value="America/Los_Angeles">Pacific (PT)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">
                  Data Retention: <span className="text-navy">{retention} days</span>
                </label>
                <input
                  type="range"
                  min={30}
                  max={365}
                  step={30}
                  value={retention}
                  onChange={(e) => setRetention(Number(e.target.value))}
                  className="w-full accent-sky-dark"
                />
                <div className="flex justify-between text-xs text-text-muted mt-1">
                  <span>30 days</span>
                  <span>365 days</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Appearance */}
          <Card>
            <h3 className="text-xl font-heading font-semibold text-text-primary mb-4">Appearance</h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-text-primary">Dark Mode</p>
                <p className="text-sm text-text-muted">Switch between light and dark theme</p>
              </div>
              <ThemeToggle />
            </div>
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
