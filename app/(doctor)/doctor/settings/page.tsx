'use client';

import { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/lib/stores/authStore';
import { useThemeStore } from '@/lib/stores/themeStore';

function Toggle({ checked, onChange, id }: { checked: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <button
      role="switch"
      id={id}
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-sky focus:ring-offset-2 ${
        checked ? 'bg-sky-dark' : 'bg-gray-200 dark:bg-gray-600'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export default function DoctorSettingsPage() {
  const { user } = useAuthStore();
  const { theme, setTheme } = useThemeStore();

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [saved, setSaved] = useState(false);

  const [criticalAlerts, setCriticalAlerts] = useState(true);
  const [warningAlerts, setWarningAlerts] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [volume, setVolume] = useState(75);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const playTestSound = () => {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime((volume / 100) * 0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.5);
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
                <label htmlFor="doc-name" className="block text-sm font-semibold text-text-primary mb-1.5">Full Name</label>
                <input
                  id="doc-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                />
              </div>
              <div>
                <label htmlFor="doc-email" className="block text-sm font-semibold text-text-primary mb-1.5">Email</label>
                <input
                  id="doc-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-card-border bg-surface text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-sky"
                />
              </div>
              <div className="flex items-center gap-3 pt-1">
                <Button type="submit" variant="primary">Save Changes</Button>
                {saved && (
                  <span className="inline-flex items-center gap-1.5 text-sm text-normal font-medium">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Saved successfully
                  </span>
                )}
              </div>
            </form>
          </Card>

          {/* Notification Preferences */}
          <Card>
            <h3 className="text-xl font-heading font-semibold text-text-primary mb-5">Notification Preferences</h3>
            <div className="space-y-5">

              {/* Critical patient alerts */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-text-primary">Critical Patient Alerts</p>
                  <p className="text-sm text-text-muted">Notify immediately when a patient enters critical status</p>
                </div>
                <Toggle id="critical-toggle" checked={criticalAlerts} onChange={setCriticalAlerts} />
              </div>

              <div className="border-t border-card-border" />

              {/* Warning alerts */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-text-primary">Warning Alerts</p>
                  <p className="text-sm text-text-muted">Notify when vitals enter the warning range</p>
                </div>
                <Toggle id="warning-toggle" checked={warningAlerts} onChange={setWarningAlerts} />
              </div>

              <div className="border-t border-card-border" />

              {/* Sound alerts */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-text-primary">Sound Alerts</p>
                  <p className="text-sm text-text-muted">Play audio for critical and warning alerts</p>
                </div>
                <Toggle id="sound-toggle" checked={soundAlerts} onChange={setSoundAlerts} />
              </div>

              {/* Volume slider — only visible when sound is on */}
              {soundAlerts && (
                <div className="space-y-3 pl-0">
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
                    <button
                      type="button"
                      onClick={playTestSound}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-card-border bg-surface text-sm font-medium text-text-primary hover:bg-sky-pale hover:border-sky transition-colors"
                    >
                      <svg className="w-4 h-4 text-sky-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Test Sound
                    </button>
                  </div>
                </div>
              )}

              <div className="border-t border-card-border" />

              {/* Email notifications */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-text-primary">Email Notifications</p>
                  <p className="text-sm text-text-muted">Receive daily patient summaries and alert digests</p>
                </div>
                <Toggle id="email-toggle" checked={emailNotifs} onChange={setEmailNotifs} />
              </div>

            </div>
          </Card>

          {/* Appearance */}
          <Card>
            <h3 className="text-xl font-heading font-semibold text-text-primary mb-5">Appearance</h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-text-primary">Theme</p>
                <p className="text-sm text-text-muted">Choose between light and dark appearance</p>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-sky-pale border border-card-border">
                <button
                  onClick={() => setTheme('light')}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    theme === 'light'
                      ? 'bg-white text-navy shadow-sm border border-card-border'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  Light
                </button>
                <button
                  onClick={() => setTheme('dark')}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    theme === 'dark'
                      ? 'bg-navy text-white shadow-sm'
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

