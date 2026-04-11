'use client';

import { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { useAuthStore } from '@/lib/stores/authStore';

export default function PatientSettingsPage() {
  const { user } = useAuthStore();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('+1 234 567 8900');
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <RoleLayout allowedRole="patient">
      <DashboardShell title="Settings">
        <div className="space-y-6 max-w-2xl mx-auto">
          {/* Personal info */}
          <Card>
            <h3 className="text-xl font-heading font-semibold text-text-primary mb-5">Personal Information</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1.5">Contact Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                />
              </div>
              <div className="flex items-center gap-3 pt-1">
                <Button type="submit" variant="primary">Save Changes</Button>
                {saved && <span className="text-sm text-normal font-medium">✓ Saved</span>}
              </div>
            </form>
          </Card>

          {/* Notification preferences */}
          <Card>
            <h3 className="text-xl font-heading font-semibold text-text-primary mb-4">Notification Preferences</h3>
            <div className="space-y-4">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-medium text-text-primary">Sound Alerts</p>
                  <p className="text-sm text-text-muted">Play audio for critical alerts</p>
                </div>
                <input
                  type="checkbox"
                  checked={soundAlerts}
                  onChange={(e) => setSoundAlerts(e.target.checked)}
                  className="w-5 h-5 accent-sky-dark"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <p className="font-medium text-text-primary">Email Notifications</p>
                  <p className="text-sm text-text-muted">Receive daily health summaries</p>
                </div>
                <input
                  type="checkbox"
                  checked={emailNotifs}
                  onChange={(e) => setEmailNotifs(e.target.checked)}
                  className="w-5 h-5 accent-sky-dark"
                />
              </label>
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
