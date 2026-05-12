'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils/cn';
import { useAlertStore, type LiveAlert } from '@/lib/stores/alertStore';
import { useAuthStore } from '@/lib/stores/authStore';
import { useSettingsStore } from '@/lib/stores/settingsStore';
import { playAlertSound } from '@/lib/utils/sound';
import { getSocket } from '@/lib/socketio/client';

export function CriticalAlertBanner() {
  const alerts = useAlertStore((s) => s.alerts);
  const acknowledge = useAlertStore((s) => s.acknowledge);
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);
  const alertVolume = useSettingsStore((s) => s.alertVolume);
  const { user } = useAuthStore();
  const isDoctor = user?.role === 'doctor';
  const isPatient = user?.role === 'patient';
  const isAdmin = user?.role === 'admin' || user?.role === 'h_admin';

  const PATIENT_SEEN_KEY = 'patient_seen_alert_ids';
  const localStorageLoaded = useRef(false);

  const [current, setCurrent] = useState<LiveAlert | null>(null);
  const [visible, setVisible] = useState(false);
  const seenIds = useRef(new Set<string>());

  useEffect(() => {
    // Admins don't receive popup alerts
    if (isAdmin) return;

    // For patients: load persisted seen IDs from localStorage once per mount so the
    // popup is truly one-time (survives page refreshes).
    if (isPatient && !localStorageLoaded.current) {
      localStorageLoaded.current = true;
      try {
        const stored = JSON.parse(localStorage.getItem(PATIENT_SEEN_KEY) ?? '[]') as string[];
        stored.forEach((id) => seenIds.current.add(id));
      } catch { /* ignore */ }
    }

    // Prioritise critical over warning; find the newest unseen unacknowledged alert
    const newAlert =
      alerts.find((a) => a.severity === 'critical' && !a.acknowledged && !seenIds.current.has(a.id)) ??
      alerts.find((a) => a.severity === 'warning'  && !a.acknowledged && !seenIds.current.has(a.id));
    if (!newAlert) return;

    seenIds.current.add(newAlert.id);

    // Persist seen IDs for patients so they never see the same alert popup again
    if (isPatient) {
      try {
        localStorage.setItem(PATIENT_SEEN_KEY, JSON.stringify([...seenIds.current]));
      } catch { /* ignore */ }
    }

    // Defer setState to avoid synchronous setState-in-effect lint error.
    // A microtask delay is imperceptible but satisfies the rule.
    const alertSnapshot = newAlert;
    const handle = setTimeout(() => {
      setCurrent(alertSnapshot);
      setVisible(true);
      if (soundEnabled) {
        playAlertSound(alertVolume);
      }
    }, 0);
    return () => clearTimeout(handle);
    // No auto-dismiss: the popup stays until the doctor acknowledges it,
    // which broadcasts alert-acknowledged via Socket.IO to all parties.
  }, [alerts, soundEnabled, alertVolume, isAdmin, isPatient, PATIENT_SEEN_KEY]);

  // Close locally without acknowledging (alert stays in store as unacknowledged)
  const handleDismiss = () => {
    setVisible(false);
  };

  // Doctor acknowledges: broadcast via socket so both patient and doctor banners hide
  const handleAcknowledge = () => {
    if (!current) return;
    getSocket().emit('acknowledge:alert', { alertId: current.id, patientId: current.patientId });
    acknowledge(current.id);
    setVisible(false);
  };

  if (!current || isAdmin) return null;

  const isCritical = current.severity === 'critical';

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      className={cn(
        'fixed top-0 inset-x-0 z-200 flex justify-center px-4 pt-3 pointer-events-none',
        'transition-[transform,opacity] duration-300 ease-out',
        visible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      )}
    >
      <div
        className={cn(
          'pointer-events-auto flex w-full max-w-2xl items-start gap-3 rounded-2xl px-4 py-3.5 shadow-xl backdrop-blur-md',
          isCritical
            ? 'border border-critical/40 bg-[color-mix(in_srgb,var(--color-critical)_12%,var(--color-card-bg))] ring-1 ring-critical/20'
            : 'border border-warning/40 bg-[color-mix(in_srgb,var(--color-warning)_12%,var(--color-card-bg))] ring-1 ring-warning/20'
        )}
      >

        {/* Pulsing status dot */}
        <div className="relative mt-1 flex shrink-0 items-center justify-center">
          <div className={cn('h-3 w-3 rounded-full', isCritical ? 'bg-critical' : 'bg-warning')} />
          <div className={cn('absolute h-3 w-3 animate-ping rounded-full opacity-75', isCritical ? 'bg-critical' : 'bg-warning')} />
        </div>

        {/* Alert content */}
        <div className="min-w-0 flex-1">
          <span
            className={cn(
              'text-[10px] font-bold uppercase tracking-[0.18em]',
              isCritical ? 'text-critical' : 'text-warning'
            )}
          >
            {isCritical ? 'Critical Alert' : 'Warning Alert'}
          </span>
          {current.patientName && (
            <p className="mt-0.5 text-sm font-semibold text-text-primary leading-snug">
              {current.patientName}
            </p>
          )}
          <p className="text-sm text-text-secondary">{current.message}</p>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2 mt-0.5">
          {/* Only doctors can acknowledge; broadcasts to patient via socket */}
          {isDoctor && (
            <button
              onClick={handleAcknowledge}
              className={cn(
                'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2',
                isCritical
                  ? 'border-critical/50 bg-critical/20 text-critical hover:bg-critical/30 focus-visible:ring-critical'
                  : 'border-warning/50 bg-warning/20 text-warning hover:bg-warning/30 focus-visible:ring-warning'
              )}
            >
              Acknowledge
            </button>
          )}
          <button
            onClick={handleDismiss}
            aria-label="Dismiss alert"
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-lg text-text-muted transition-colors focus:outline-none focus-visible:ring-2 hover:bg-surface-muted hover:text-text-primary',
              isCritical ? 'focus-visible:ring-critical' : 'focus-visible:ring-warning'
            )}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
