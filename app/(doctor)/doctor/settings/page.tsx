'use client';

import { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { useAuthStore } from '@/lib/stores/authStore';

export default function DoctorSettingsPage() {
  const { user } = useAuthStore();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    // In production this would call the API
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <RoleLayout allowedRole="doctor">
      <DashboardShell title="Settings">
        <div className="space-y-6 max-w-2xl mx-auto">
          {/* Profile */}
          <Card>
            <h3 className="text-xl font-heading font-semibold text-text-primary mb-5">Profile Information</h3>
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
              <div className="flex items-center gap-3 pt-1">
                <Button type="submit" variant="primary">Save Changes</Button>
                {saved && <span className="text-sm text-normal font-medium">✓ Saved successfully</span>}
              </div>
            </form>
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

          {/* Account */}
          <Card>
            <h3 className="text-xl font-heading font-semibold text-text-primary mb-4">Account</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium text-text-primary">Role</p>
                  <p className="text-sm text-text-muted capitalize">{user?.role}</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-sky-pale text-sky-dark text-xs font-semibold capitalize">{user?.role}</span>
              </div>
              <div className="border-t border-card-border pt-3">
                <p className="font-medium text-text-primary mb-1">Change Password</p>
                <p className="text-sm text-text-muted">Password changes are handled via the reset email flow.</p>
              </div>
            </div>
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
