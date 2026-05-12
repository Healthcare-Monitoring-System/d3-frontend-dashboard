'use client';

/**
 * MessageNotificationBanner
 * Shown to patients only when an UNREAD message arrives via Socket.IO.
 * Slides in from the top, auto-dismisses after 8 s.
 * Marks the message as read in the DB when "View" is clicked or auto-dismissed.
 */

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { useMessageStore, type Message } from '@/lib/stores/messageStore';
import { useAuthStore } from '@/lib/stores/authStore';
import { apiClient } from '@/lib/api/client';

export function MessageNotificationBanner() {
  const { user }        = useAuthStore();
  const isPatient       = user?.role === 'patient';
  const messages        = useMessageStore((s) => s.messages);
  const markMessageRead = useMessageStore((s) => s.markMessageRead);

  const [current, setCurrent]   = useState<Message | null>(null);
  const [visible, setVisible]   = useState(false);
  const seenIds                 = useRef(new Set<string>());
  const dismissTimer            = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router                  = useRouter();

  useEffect(() => {
    if (!isPatient) return;

    // Only show popup for messages that are NOT yet read and not yet seen this session
    const newest = [...messages]
      .reverse()
      .find((m) => !m.isRead && !seenIds.current.has(m.id));
    if (!newest) return;

    seenIds.current.add(newest.id);
    setCurrent(newest);
    setVisible(true);

    if (dismissTimer.current) clearTimeout(dismissTimer.current);
    // Auto-dismiss after 8 s — also mark as read so it never pops up again
    dismissTimer.current = setTimeout(() => {
      setVisible(false);
      markMessageRead(newest.id);
      apiClient.markMessageRead(newest.id).catch(() => {});
    }, 8_000);
  }, [messages, isPatient, markMessageRead]);

  useEffect(() => {
    return () => {
      if (dismissTimer.current) clearTimeout(dismissTimer.current);
    };
  }, []);

  const handleView = () => {
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
    if (current) {
      markMessageRead(current.id);
      apiClient.markMessageRead(current.id).catch(() => {});
    }
    setVisible(false);
    router.push('/patient/messages');
  };

  const handleDismiss = () => {
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
    if (current) {
      markMessageRead(current.id);
      apiClient.markMessageRead(current.id).catch(() => {});
    }
    setVisible(false);
  };

  if (!current || !isPatient) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={cn(
        'fixed top-0 inset-x-0 z-[200] flex justify-center px-4 pt-3 pointer-events-none',
        'transition-[transform,opacity] duration-300 ease-out',
        visible
          ? 'translate-y-0 opacity-100'
          : '-translate-y-full opacity-0 pointer-events-none'
      )}
    >
      <div className="pointer-events-auto flex w-full max-w-lg items-start gap-3 rounded-2xl border border-sky/40 bg-[color-mix(in_srgb,var(--color-sky)_10%,var(--color-card-bg))] px-4 py-3.5 shadow-xl backdrop-blur-md ring-1 ring-sky/20">

        {/* Message icon */}
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky/20 text-navy">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-text-primary">
            New message from {current.doctorName ?? 'your doctor'}
          </p>
          <p className="text-sm text-text-muted mt-0.5 truncate">{current.note}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleView}
            className="rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-on-brand transition-colors hover:bg-navy/90"
          >
            View
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss message notification"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}


import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { useMessageStore, type Message } from '@/lib/stores/messageStore';
import { useAuthStore } from '@/lib/stores/authStore';

export function MessageNotificationBanner() {
  const { user }        = useAuthStore();
  const isPatient       = user?.role === 'patient';
  const messages        = useMessageStore((s) => s.messages);

  const [current, setCurrent]   = useState<Message | null>(null);
  const [visible, setVisible]   = useState(false);
  const seenIds                 = useRef(new Set<string>());
  const dismissTimer            = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router                  = useRouter();

  useEffect(() => {
    if (!isPatient) return;

    // Find the most recent unseen message
    const newest = [...messages]
      .reverse()
      .find((m) => !seenIds.current.has(m.id));
    if (!newest) return;

    seenIds.current.add(newest.id);
    setCurrent(newest);
    setVisible(true);

    if (dismissTimer.current) clearTimeout(dismissTimer.current);
    dismissTimer.current = setTimeout(() => setVisible(false), 8_000);
  }, [messages, isPatient]);

  useEffect(() => {
    return () => {
      if (dismissTimer.current) clearTimeout(dismissTimer.current);
    };
  }, []);

  const handleView = () => {
    setVisible(false);
    router.push('/patient/messages');
  };

  if (!current || !isPatient) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={cn(
        'fixed top-0 inset-x-0 z-[200] flex justify-center px-4 pt-3 pointer-events-none',
        'transition-[transform,opacity] duration-300 ease-out',
        visible
          ? 'translate-y-0 opacity-100'
          : '-translate-y-full opacity-0 pointer-events-none'
      )}
    >
      <div className="pointer-events-auto flex w-full max-w-lg items-start gap-3 rounded-2xl border border-sky/40 bg-[color-mix(in_srgb,var(--color-sky)_10%,var(--color-card-bg))] px-4 py-3.5 shadow-xl backdrop-blur-md ring-1 ring-sky/20">

        {/* Message icon */}
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky/20 text-navy">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-text-primary">
            New message from {current.doctorName ?? 'your doctor'}
          </p>
          <p className="text-sm text-text-muted mt-0.5 truncate">{current.note}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleView}
            className="rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-on-brand transition-colors hover:bg-navy/90"
          >
            View
          </button>
          <button
            type="button"
            onClick={() => setVisible(false)}
            aria-label="Dismiss message notification"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
