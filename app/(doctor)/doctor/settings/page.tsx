'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card, CardFooter, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { useToast } from '@/components/notifications/ToastProvider';
import { useAuthStore } from '@/lib/stores/authStore';
import { useThemeStore } from '@/lib/stores/themeStore';
import { useSettingsStore } from '@/lib/stores/settingsStore';
import { playTestSound } from '@/lib/utils/sound';
import { AvatarUpload } from '@/components/ui/AvatarUpload';
import { updateProfile } from '@/lib/api/backend/profileApi';
import { isDatabaseUserId } from '@/lib/auth/profileResolver';

export default function DoctorSettingsPage() {
  const { user, setUser } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const { soundEnabled: soundAlerts, alertVolume: volume, setSoundEnabled: setSoundAlerts, setAlertVolume: setVolume } = useSettingsStore();
  const toast = useToast();

  const [name, setName] = useState(user?.name ?? '');
  const [firstName, setFirstName] = useState(user?.firstName ?? user?.name?.split(' ')[0] ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? user?.name?.split(' ').slice(1).join(' ') ?? '');
  const [email] = useState(user?.email ?? '');
  const [contactNo, setContactNo] = useState(user?.contactNo ?? '');
  const [avatar, setAvatar] = useState<string | undefined>(user?.avatar);

  // Sync state when Zustand rehydrates from localStorage after page refresh
  useEffect(() => {
    if (!user) return;
    setName(user.name ?? '');
    setFirstName(user.firstName ?? user.name?.split(' ')[0] ?? '');
    setLastName(user.lastName ?? user.name?.split(' ').slice(1).join(' ') ?? '');
    setContactNo(user.contactNo ?? '');
    setAvatar(user.avatar);
  }, [user?.id, user?.name, user?.firstName, user?.lastName, user?.contactNo, user?.avatar]); // eslint-disable-line react-hooks/exhaustive-deps
  const [isSaving, setIsSaving] = useState(false);

  // Age computed from birthDay (read-only display)
  const age = user?.birthDay
    ? Math.floor((Date.now() - new Date(user.birthDay).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : undefined;

  const [criticalAlerts, setCriticalAlerts] = useState(true);
  const [warningAlerts, setWarningAlerts] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(true);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    try {
      if (isDatabaseUserId(user.id)) {
        await updateProfile(user.id, {
          firstName: firstName.trim() || undefined,
          lastName:  lastName.trim()  || undefined,
          contactNo: contactNo.trim() || undefined,
        });
      }

      const fullName = `${firstName} ${lastName}`.trim();
      setUser({
        ...user,
        name: fullName,
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        contactNo: contactNo.trim() || null,
        avatar: avatar ?? undefined,
      });
      toast.success(
        'Settings saved',
        isDatabaseUserId(user.id)
          ? 'Your doctor settings were updated successfully.'
          : 'Your doctor settings were saved locally in the frontend session.',
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      toast.error('Save failed', msg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <RoleLayout allowedRole="doctor">
      <DashboardShell title="Settings">
        <div className="mx-auto max-w-3xl space-y-6">

          <Card>
            <CardHeader
              title="Profile Information"
              description="Standardize the doctor profile details shown across dashboard, patient records, and reports."
            />
            <form onSubmit={handleSave} className="space-y-5">
              <AvatarUpload
                value={avatar}
                name={name || user?.name || 'Dr'}
                onChange={setAvatar}
              />
              <div className="border-t border-card-border" />
              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  id="doc-firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  label="First Name"
                  fullWidth
                />
                <Input
                  id="doc-lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  label="Last Name"
                  fullWidth
                />
                <Input
                  id="doc-email"
                  type="email"
                  value={email}
                  label="Email Address"
                  helperText="Contact your administrator to change your email."
                  fullWidth
                  disabled
                  readOnly
                />
                {age !== undefined && (
                  <Input
                    id="doc-age"
                    value={`${age} years`}
                    label="Age"
                    fullWidth
                    disabled
                    readOnly
                  />
                )}
                {user?.gender && (
                  <Input
                    id="doc-gender"
                    value={user.gender.charAt(0).toUpperCase() + user.gender.slice(1)}
                    label="Gender"
                    helperText="Contact your administrator to update this."
                    fullWidth
                    disabled
                    readOnly
                  />
                )}
              </div>
              <Input
                id="doc-contactNo"
                type="tel"
                value={contactNo}
                onChange={(e) => setContactNo(e.target.value)}
                label="Contact Number"
                helperText="Your care team uses this for follow-up."
                fullWidth
              />
              <CardFooter className="flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <div className="text-sm text-text-muted">
                  Changes update only your displayed profile information.
                </div>
                <div className="flex items-center gap-3">
                  <Button type="submit" variant="primary" isLoading={isSaving} aria-busy={isSaving}>
                    Save Changes
                  </Button>
                </div>
              </CardFooter>
            </form>
          </Card>

          <Card>
            <CardHeader
              title="Notification Preferences"
              description="Tune how patient events surface so urgent changes remain easy to triage."
            />
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4 rounded-xl border border-card-border bg-surface-muted/40 p-4">
                <div>
                  <p className="font-medium text-text-primary">Critical Patient Alerts</p>
                  <p className="text-sm text-text-muted">Notify immediately when a patient enters critical status</p>
                </div>
                <Switch checked={criticalAlerts} onChange={setCriticalAlerts} />
              </div>

              <div className="border-t border-card-border" />

              <div className="flex items-start justify-between gap-4 rounded-xl border border-card-border bg-surface-muted/40 p-4">
                <div>
                  <p className="font-medium text-text-primary">Warning Alerts</p>
                  <p className="text-sm text-text-muted">Notify when vitals enter the warning range</p>
                </div>
                <Switch checked={warningAlerts} onChange={setWarningAlerts} />
              </div>

              <div className="border-t border-card-border" />

              <div className="flex items-start justify-between gap-4 rounded-xl border border-card-border bg-surface-muted/40 p-4">
                <div>
                  <p className="font-medium text-text-primary">Sound Alerts</p>
                  <p className="text-sm text-text-muted">Play audio for critical and warning alerts</p>
                </div>
                <Switch checked={soundAlerts} onChange={setSoundAlerts} />
              </div>

              {soundAlerts && (
                <div className="space-y-3 rounded-xl border border-card-border bg-surface p-4">
                  <div className="flex items-center justify-between">
                    <label htmlFor="doc-volume" className="text-sm font-medium text-text-primary">Alert Volume</label>
                    <span className="text-sm font-semibold text-sky-dark tabular-nums">{volume}%</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <svg className="w-4 h-4 text-text-muted flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072M12 6v12m0 0l-3-3m3 3l3-3" />
                    </svg>
                    <input
                      id="doc-volume"
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={volume}
                      onChange={(e) => setVolume(Number(e.target.value))}
                      className="flex-1 h-2 rounded-full accent-sky-dark cursor-pointer"
                    />
                    <svg className="w-5 h-5 text-text-muted flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072M17.95 6.05a8 8 0 010 11.9M6.343 9.657L4.929 11.07a4 4 0 000 1.86l1.414 1.414M12 3v18" />
                    </svg>
                  </div>
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={playTestSound.bind(null, volume)}
                      leftIcon={
                        <svg className="w-4 h-4 text-sky-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      }
                    >
                      Test Sound
                    </Button>
                  </div>
                </div>
              )}

              <div className="border-t border-card-border" />

              <div className="flex items-start justify-between gap-4 rounded-xl border border-card-border bg-surface-muted/40 p-4">
                <div>
                  <p className="font-medium text-text-primary">Email Notifications</p>
                  <p className="text-sm text-text-muted">Receive daily patient summaries and alert digests</p>
                </div>
                <Switch checked={emailNotifs} onChange={setEmailNotifs} />
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Appearance"
              description="Keep the same visual mode across patient lists, monitoring, and reports."
            />
            <div className="flex flex-col gap-4 rounded-xl border border-card-border bg-surface-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-text-primary">Theme</p>
                <p className="text-sm text-text-muted">Choose between light and dark appearance</p>
              </div>
              <div className="flex flex-wrap items-center gap-1 rounded-xl border border-card-border bg-sky-pale p-1">
                <button
                  type="button"
                  aria-pressed={theme === 'light'}
                  onClick={() => setTheme('light')}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    theme === 'light'
                      ? 'bg-surface text-navy shadow-sm border border-card-border'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  Light
                </button>
                <button
                  type="button"
                  aria-pressed={theme === 'dark'}
                  onClick={() => setTheme('dark')}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    theme === 'dark'
                      ? 'bg-navy text-on-brand shadow-sm'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                  Dark
                </button>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Account"
              description="Reference-only account details and password reset guidance."
            />
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-card-border bg-surface-muted/40 px-4 py-3">
                <div>
                  <p className="font-medium text-text-primary">Role</p>
                  <p className="text-sm text-text-muted capitalize">{user?.role}</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-sky-pale text-sky-dark text-xs font-semibold capitalize">{user?.role}</span>
              </div>
              <div className="rounded-xl border border-card-border bg-surface-muted/40 p-4">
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
