'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card, CardFooter, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/notifications/ToastProvider';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { VITAL_THRESHOLDS } from '@/lib/types/vital';
import { AvatarUpload } from '@/components/ui/AvatarUpload';
import { useAuthStore } from '@/lib/stores/authStore';
import { updateProfile } from '@/lib/api/backend/profileApi';
import { refreshUserIdFromSession } from '@/lib/auth/sessionRefresh';
import { apiClient } from '@/lib/api/client';
import type { AlertThresholds } from '@/lib/api/backend/settingsApi';

const DEFAULT_THRESHOLDS: AlertThresholds = {
  hrCritical:     VITAL_THRESHOLDS.pulse_rate.critical.max,    // 120
  hrWarning:      VITAL_THRESHOLDS.pulse_rate.warning.max,     // 100
  hrLow:          40,   // lower critical (bradycardia)
  hrLowWarning:   50,   // lower warning
  spo2Critical:   VITAL_THRESHOLDS.spo2.critical.min,          // 90
  spo2Warning:    VITAL_THRESHOLDS.spo2.warning.min,           // 94
  tempCritical:   VITAL_THRESHOLDS.temperature.critical.max,   // 39.0
  tempWarning:    VITAL_THRESHOLDS.temperature.warning.max,    // 38.0
  tempLow:        35.0, // lower critical (hypothermia)
  tempLowWarning: 36.0, // lower warning
};

export default function AdminSettingsPage() {
  const { user, setUser } = useAuthStore();
  const toast = useToast();

  const [adminFirstName, setAdminFirstName] = useState(user?.firstName ?? user?.name?.split(' ')[0] ?? '');
  const [adminLastName, setAdminLastName] = useState(user?.lastName ?? user?.name?.split(' ').slice(1).join(' ') ?? '');
  const [adminEmail] = useState(user?.email ?? '');
  const [avatar, setAvatar] = useState<string | undefined>(user?.avatar);

  // Sync state when Zustand rehydrates from localStorage after page refresh
  useEffect(() => {
    if (!user) return;
    setAdminFirstName(user.firstName ?? user.name?.split(' ')[0] ?? '');
    setAdminLastName(user.lastName ?? user.name?.split(' ').slice(1).join(' ') ?? '');
    setAvatar(user.avatar);
  }, [user?.id, user?.name, user?.firstName, user?.lastName, user?.avatar]); // eslint-disable-line react-hooks/exhaustive-deps
  const [isProfileSaving, setIsProfileSaving] = useState(false);

  const [thresholds, setThresholds] = useState(DEFAULT_THRESHOLDS);
  const [timezone, setTimezone] = useState('UTC');
  const [retention, setRetention] = useState(90);
  const [isSaving, setIsSaving] = useState(false);

  // Load persisted thresholds from the backend on mount
  useEffect(() => {
    apiClient.getAlertThresholds().then((data) => {
      setThresholds({
        hrCritical:     data.hrCritical,
        hrWarning:      data.hrWarning,
        hrLow:          data.hrLow          ?? DEFAULT_THRESHOLDS.hrLow,
        hrLowWarning:   data.hrLowWarning   ?? DEFAULT_THRESHOLDS.hrLowWarning,
        spo2Critical:   data.spo2Critical,
        spo2Warning:    data.spo2Warning,
        tempCritical:   data.tempCritical,
        tempWarning:    data.tempWarning,
        tempLow:        data.tempLow        ?? DEFAULT_THRESHOLDS.tempLow,
        tempLowWarning: data.tempLowWarning ?? DEFAULT_THRESHOLDS.tempLowWarning,
      });
    }).catch(() => { /* keep defaults */ });
  }, []);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsProfileSaving(true);
    try {
      const resolvedUser = await refreshUserIdFromSession(user);
      await updateProfile(resolvedUser.id, {
        avatarUrl: avatar ?? null,
      });

      setUser({
        ...resolvedUser,
        avatar: avatar ?? undefined,
      });
      toast.success('Profile saved', 'Your administrator profile was updated successfully.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      toast.error('Save failed', msg);
    } finally {
      setIsProfileSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await apiClient.saveAlertThresholds(thresholds);
      toast.success('Thresholds saved', 'Alert thresholds have been updated and will take effect immediately.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      toast.error('Save failed', msg);
    } finally {
      setIsSaving(false);
    }
  };

  const setField = (key: keyof typeof DEFAULT_THRESHOLDS) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setThresholds((prev) => ({ ...prev, [key]: Number(e.target.value) }));

  return (
    <RoleLayout allowedRole="admin">
      <DashboardShell title="System Settings" fallbackRole="admin">
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Administrator profile */}
          <Card>
            <CardHeader
              title="Administrator Profile"
              description="Your display name and email appear in audit logs and system notifications."
            />
            <form onSubmit={handleProfileSave} className="space-y-5">
              <AvatarUpload
                value={avatar}
                name={`${adminFirstName} ${adminLastName}`.trim() || user?.name || 'Ad'}
                onChange={setAvatar}
              />
              <div className="border-t border-card-border" />
              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  id="admin-firstName"
                  value={adminFirstName}
                  label="First Name"
                  helperText="Name is managed via Keycloak and cannot be changed here."
                  fullWidth
                  disabled
                  readOnly
                />
                <Input
                  id="admin-lastName"
                  value={adminLastName}
                  label="Last Name"
                  helperText="Name is managed via Keycloak and cannot be changed here."
                  fullWidth
                  disabled
                  readOnly
                />
                <Input
                  id="admin-email"
                  type="email"
                  value={adminEmail}
                  label="Email Address"
                  helperText="Contact your system administrator to change email."
                  fullWidth
                  disabled
                  readOnly
                />
              </div>
              <CardFooter className="flex justify-end">
                <Button type="submit" variant="primary" isLoading={isProfileSaving} aria-busy={isProfileSaving}>
                  Save Profile
                </Button>
              </CardFooter>
            </form>
          </Card>

          <Card>
            <CardHeader
              title="Alert Thresholds"
              description="Define the warning and critical ranges used across monitoring, alerts, and management dashboards."
            />
            <form onSubmit={handleSave} className="space-y-5">
              <div className="space-y-4 rounded-xl border border-card-border bg-surface-muted/40 p-4">
                <div>
                  <h4 className="font-semibold text-text-primary">Heart Rate</h4>
                  <p className="text-sm text-text-muted">Used for patient cards, live monitoring, and alert escalation.</p>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <Input type="number" value={thresholds.hrCritical} onChange={setField('hrCritical')} label="Upper Critical (bpm)" helperText="Alert when above this bpm (tachycardia)." fullWidth />
                  <Input type="number" value={thresholds.hrWarning} onChange={setField('hrWarning')} label="Upper Warning (bpm)" helperText="Warn when above this bpm." fullWidth />
                  <Input type="number" value={thresholds.hrLow} onChange={setField('hrLow')} label="Lower Critical (bpm)" helperText="Alert when below this bpm (bradycardia)." fullWidth />
                  <Input type="number" value={thresholds.hrLowWarning} onChange={setField('hrLowWarning')} label="Lower Warning (bpm)" helperText="Warn when below this bpm." fullWidth />
                </div>
              </div>

              <div className="space-y-4 rounded-xl border border-card-border bg-surface-muted/40 p-4">
                <div>
                  <h4 className="font-semibold text-text-primary">SpO2</h4>
                  <p className="text-sm text-text-muted">Defines low-oxygen status treatment in monitoring and reports.</p>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <Input type="number" value={thresholds.spo2Critical} onChange={setField('spo2Critical')} label="Critical Threshold" helperText="Trigger when below this percentage." fullWidth />
                  <Input type="number" value={thresholds.spo2Warning} onChange={setField('spo2Warning')} label="Warning Threshold" helperText="Trigger when below this percentage." fullWidth />
                </div>
              </div>

              <div className="space-y-4 rounded-xl border border-card-border bg-surface-muted/40 p-4">
                <div>
                  <h4 className="font-semibold text-text-primary">Temperature</h4>
                  <p className="text-sm text-text-muted">Used for fever detection and device-driven exception states.</p>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <Input type="number" step="0.1" value={thresholds.tempCritical} onChange={setField('tempCritical')} label="Upper Critical (°C)" helperText="Alert when above this temperature (hyperthermia)." fullWidth />
                  <Input type="number" step="0.1" value={thresholds.tempWarning} onChange={setField('tempWarning')} label="Upper Warning (°C)" helperText="Warn when above this temperature." fullWidth />
                  <Input type="number" step="0.1" value={thresholds.tempLow} onChange={setField('tempLow')} label="Lower Critical (°C)" helperText="Alert when below this temperature (hypothermia)." fullWidth />
                  <Input type="number" step="0.1" value={thresholds.tempLowWarning} onChange={setField('tempLowWarning')} label="Lower Warning (°C)" helperText="Warn when below this temperature." fullWidth />
                </div>
              </div>

              <CardFooter className="flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <div className="text-sm text-text-muted">
                  These limits apply systemwide without changing data ingestion or alert logic.
                </div>
                <div className="flex items-center gap-3">
                  <Button type="submit" variant="primary" isLoading={isSaving} aria-busy={isSaving}>
                    Save Thresholds
                  </Button>
                </div>
              </CardFooter>
            </form>
          </Card>

          <Card>
            <CardHeader
              title="System Preferences"
              description="Set the default environment behavior used by dashboards and historical views."
            />
            <div className="space-y-4">
              <div className="rounded-xl border border-card-border bg-surface-muted/40 p-4">
                <label htmlFor="admin-timezone" className="ui-label">Default Timezone</label>
                <select
                  id="admin-timezone"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="ui-input-base mt-1.5 w-full px-4 text-sm"
                >
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern (ET)</option>
                  <option value="America/Chicago">Central (CT)</option>
                  <option value="America/Los_Angeles">Pacific (PT)</option>
                </select>
                <p className="mt-1.5 text-sm text-text-muted">Used as the default display timezone for admin-facing records.</p>
              </div>
              <div className="rounded-xl border border-card-border bg-surface-muted/40 p-4">
                <label htmlFor="admin-retention" className="block text-sm font-semibold text-text-primary mb-1.5">
                  Data Retention: <span className="text-navy">{retention} days</span>
                </label>
                <input
                  id="admin-retention"
                  type="range"
                  min={30}
                  max={365}
                  step={30}
                  value={retention}
                  onChange={(e) => setRetention(Number(e.target.value))}
                  className="w-full accent-sky-dark focus-visible:rounded-lg"
                />
                <div className="flex justify-between text-xs text-text-muted mt-1">
                  <span>30 days</span>
                  <span>365 days</span>
                </div>
                <p className="mt-2 text-sm text-text-muted">Older records keep their logic and history; this only controls the configured retention window.</p>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Appearance"
              description="Set the shared admin shell appearance without changing page behavior."
            />
            <div className="flex flex-col gap-4 rounded-xl border border-card-border bg-surface-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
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
