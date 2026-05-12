'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils/cn';
import { useAlertStore, type LiveAlert } from '@/lib/stores/alertStore';
import { useAuthStore } from '@/lib/stores/authStore';
import { useSettingsStore } from '@/lib/stores/settingsStore';
import { playAlertSound } from '@/lib/utils/sound';
import { apiClient } from '@/lib/api/client';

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
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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

    const newCritical = alerts.find(
      (a) => a.severity === 'critical' && !a.acknowledged && !seenIds.current.has(a.id)
    );
    if (!newCritical) return;

    seenIds.current.add(newCritical.id);

    // Persist seen IDs for patients so they never see the same alert popup again
    if (isPatient) {
      try {
        localStorage.setItem(PATIENT_SEEN_KEY, JSON.stringify([...seenIds.current]));
      } catch { /* ignore */ }
    }

    setCurrent(newCritical);
    setVisible(true);

    if (soundEnabled) {
      playAlertSound(alertVolume);
    }

    if (dismissTimer.current) clearTimeout(dismissTimer.current);
    dismissTimer.current = setTimeout(() => setVisible(false), 8000);
  }, [alerts, soundEnabled, alertVolume, isAdmin, isPatient, PATIENT_SEEN_KEY]);

  useEffect(() => {
    return () => {
      if (dismissTimer.current) clearTimeout(dismissTimer.current);
    };
  }, []);

  const handleDismiss = () => {
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
    // Both patients and doctors: acknowledge in DB on dismiss so the popup
    // never re-appears (acknowledged=true means it won't be in the next API load)
    if (current) {
      apiClient.acknowledgeAlert(current.id).catch(() => {});
      acknowledge(current.id);
    }
    setVisible(false);
  };

  const handleAcknowledge = async () => {
    if (!current) return;
    try {
      await apiClient.acknowledgeAlert(current.id);
    } catch { /* non-fatal — local store still updated */ }
    acknowledge(current.id);
    setVisible(false);
  };

  if (!current || isAdmin) return null;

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
      <div className="pointer-events-auto flex w-full max-w-2xl items-start gap-3 rounded-2xl border border-critical/40 bg-[color-mix(in_srgb,var(--color-critical)_12%,var(--color-card-bg))] px-4 py-3.5 shadow-xl backdrop-blur-md ring-1 ring-critical/20">

        {/* Pulsing critical dot */}
        <div className="relative mt-1 flex shrink-0 items-center justify-center">
          <div className="h-3 w-3 rounded-full bg-critical" />
          <div className="absolute h-3 w-3 animate-ping rounded-full bg-critical opacity-75" />
        </div>

        {/* Alert content */}
        <div className="min-w-0 flex-1">
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-critical">
            Critical Alert
          </span>
          <p className="mt-0.5 text-sm font-semibold text-text-primary leading-snug">
            {current.patientName}
          </p>
          <p className="text-sm text-text-secondary">{current.message}</p>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2 mt-0.5">
          {/* Only doctors can acknowledge; patients just dismiss */}
          {isDoctor && (
            <button
              onClick={handleAcknowledge}
              className="rounded-lg border border-critical/50 bg-critical/20 px-3 py-1.5 text-xs font-semibold text-critical transition-colors hover:bg-critical/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-critical"
            >
              Acknowledge
            </button>
          )}
          <button
            onClick={handleDismiss}
            aria-label="Dismiss alert"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-critical"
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
