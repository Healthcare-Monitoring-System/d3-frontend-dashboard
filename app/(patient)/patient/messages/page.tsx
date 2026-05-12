'use client';

/**
 * Patient messages page
 * Shows all messages received from doctors, oldest → newest (WhatsApp style).
 * Marks all as read on mount.
 */

import { useEffect, useRef } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { useAuthStore } from '@/lib/stores/authStore';
import { useMessageStore } from '@/lib/stores/messageStore';
import { apiClient } from '@/lib/api/client';
import { getInitials } from '@/lib/utils/getInitials';

function formatTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function PatientMessagesPage() {
  const { user }      = useAuthStore();
  const { messages, setMessages, markAllRead } = useMessageStore();
  const bottomRef     = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user?.domainId) return;
    apiClient.getMyMessages(user.domainId)
      .then((msgs) => {
        setMessages(msgs);
        // Mark all as read in DB (fire-and-forget) then clear local unread badge
        apiClient.markAllMessagesRead(user.domainId!).catch(() => {});
        markAllRead();
      })
      .catch(() => {});
  }, [user?.domainId, setMessages, markAllRead]);

  // Scroll to bottom when messages update
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <RoleLayout allowedRole="patient">
      <DashboardShell title="Messages">
        <div className="max-w-2xl mx-auto">
          <div className="rounded-2xl border border-card-border bg-card-bg shadow-sm overflow-hidden flex flex-col" style={{ minHeight: '60vh' }}>

            {/* Header */}
            <div className="px-5 py-4 border-b border-card-border bg-surface">
              <h2 className="font-heading font-semibold text-text-primary">Messages from your care team</h2>
              <p className="text-sm text-text-muted mt-0.5">
                Messages are sent by your assigned doctors.
              </p>
            </div>

            {/* Message list */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-surface-muted/30">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-text-muted gap-3">
                  <svg className="w-12 h-12 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                  <p className="text-sm">No messages yet.</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="flex items-start gap-3">
                    {/* Doctor avatar */}
                    <div className="w-9 h-9 rounded-full bg-linear-to-br from-navy to-sky-dark flex items-center justify-center text-on-brand text-xs font-bold shrink-0 mt-0.5">
                      {getInitials(msg.doctorName ?? 'Dr')}
                    </div>
                    <div className="flex-1 min-w-0">
                      {/* Bubble */}
                      <div className="inline-block max-w-full rounded-2xl rounded-tl-sm bg-surface border border-card-border px-4 py-2.5 shadow-xs">
                        <p className="text-sm font-semibold text-navy mb-1">
                          {msg.doctorName ?? 'Your Doctor'}
                        </p>
                        <p className="text-sm text-text-primary whitespace-pre-wrap wrap-break-word">{msg.note}</p>
                      </div>
                      <p className="text-[11px] text-text-muted mt-1 ml-1">{formatTime(msg.createdAt)}</p>
                    </div>
                  </div>
                ))
              )}
              <div ref={bottomRef} />
            </div>
          </div>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
