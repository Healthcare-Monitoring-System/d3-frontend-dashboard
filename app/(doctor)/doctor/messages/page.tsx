'use client';

/**
 * Doctor messages page
 * - Left panel: list of assigned patients
 * - Right panel: conversation thread (oldest → newest) with selected patient
 * - Bottom input: compose and send a message
 */

import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/lib/stores/authStore';
import { usePatientStore } from '@/lib/stores/patientStore';
import { apiClient } from '@/lib/api/client';
import type { Message } from '@/lib/stores/messageStore';
import { cn } from '@/lib/utils/cn';
import { getInitials } from '@/lib/utils/getInitials';

function formatTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function DoctorMessagesPage() {
  const searchParams  = useSearchParams();
  const router        = useRouter();
  const { user }      = useAuthStore();
  const { patients, fetchPatients } = usePatientStore();

  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(
    searchParams.get('patientId'),
  );
  const [messages, setMessages]   = useState<Message[]>([]);
  const [loadingMsgs, setLoading] = useState(false);
  const [note, setNote]           = useState('');
  const [sending, setSending]     = useState(false);
  const bottomRef                 = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchPatients(user?.domainId, user?.id);
  }, [fetchPatients, user?.domainId, user?.id]);

  // Sync patientId from URL on mount / nav
  useEffect(() => {
    const pid = searchParams.get('patientId');
    if (pid) setSelectedPatientId(pid);
  }, [searchParams]);

  // Load messages when selected patient changes
  useEffect(() => {
    if (!selectedPatientId) return;
    setLoading(true);
    apiClient.getMessagesForPatient(selectedPatientId)
      .then(setMessages)
      .catch(() => setMessages([]))
      .finally(() => setLoading(false));
  }, [selectedPatientId]);

  // Scroll to bottom when messages load
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);

  const handleSelectPatient = (pid: string) => {
    setSelectedPatientId(pid);
    router.replace(`/doctor/messages?patientId=${pid}`);
  };

  const handleSend = async () => {
    if (!note.trim() || !selectedPatientId || !user?.domainId) return;
    setSending(true);
    try {
      const sent = await apiClient.sendMessage(selectedPatientId, note.trim(), user.domainId);
      setMessages((prev) => [...prev, sent]);
      setNote('');
    } catch {
      // TODO: surface error toast
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <RoleLayout allowedRole="doctor">
      <DashboardShell title="Messages">
        <div className="flex h-[calc(100vh-8rem)] rounded-2xl border border-card-border overflow-hidden bg-card-bg shadow-sm">

          {/* ── Patient list ─────────────────────────────────────────────── */}
          <aside className="w-72 shrink-0 flex flex-col border-r border-card-border bg-surface">
            <div className="px-4 py-3 border-b border-card-border">
              <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider">
                My Patients
              </h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {patients.length === 0 ? (
                <p className="text-center text-text-muted text-sm py-10 px-4">
                  No assigned patients yet.
                </p>
              ) : (
                patients.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPatient(p.id)}
                    className={cn(
                      'w-full text-left flex items-center gap-3 px-4 py-3 transition-colors border-b border-card-border/50 last:border-0',
                      selectedPatientId === p.id
                        ? 'bg-sky-pale text-navy'
                        : 'hover:bg-surface-muted text-text-primary'
                    )}
                  >
                    <div className="w-9 h-9 rounded-full bg-linear-to-br from-navy to-sky-dark flex items-center justify-center text-on-brand text-xs font-bold shrink-0">
                      {getInitials(p.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{p.name}</p>
                      <p className="text-xs text-text-muted truncate">{p.condition}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </aside>

          {/* ── Conversation panel ───────────────────────────────────────── */}
          <div className="flex-1 flex flex-col min-w-0">
            {selectedPatient ? (
              <>
                {/* Header */}
                <div className="flex items-center gap-3 px-5 py-3 border-b border-card-border bg-surface">
                  <div className="w-9 h-9 rounded-full bg-linear-to-br from-navy to-sky-dark flex items-center justify-center text-on-brand text-xs font-bold">
                    {getInitials(selectedPatient.name)}
                  </div>
                  <div>
                    <p className="font-semibold text-text-primary">{selectedPatient.name}</p>
                    <p className="text-xs text-text-muted">{selectedPatient.condition}</p>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-surface-muted/30">
                  {loadingMsgs ? (
                    <div className="flex justify-center py-10">
                      <div className="h-6 w-6 rounded-full border-2 border-sky border-t-transparent animate-spin" />
                    </div>
                  ) : messages.length === 0 ? (
                    <p className="text-center text-text-muted text-sm py-10">
                      No messages yet. Send the first one!
                    </p>
                  ) : (
                    messages.map((msg) => (
                      <div key={msg.id} className="flex flex-col items-end">
                        <div className="max-w-[70%] rounded-2xl rounded-tr-sm bg-navy text-on-brand px-4 py-2.5 shadow-sm">
                          <p className="text-sm whitespace-pre-wrap wrap-break-word">{msg.note}</p>
                        </div>
                        <p className="text-[11px] text-text-muted mt-1 mr-1">{formatTime(msg.createdAt)}</p>
                      </div>
                    ))
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Compose */}
                <div className="px-5 py-3 border-t border-card-border bg-surface flex gap-3 items-end">
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message… (Enter to send)"
                    rows={2}
                    className="flex-1 resize-none rounded-xl border border-card-border bg-surface-muted px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-sky/50 transition"
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleSend}
                    disabled={!note.trim() || sending}
                    className="shrink-0 self-end"
                  >
                    {sending ? 'Sending…' : 'Send'}
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-text-muted gap-3">
                <svg className="w-12 h-12 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
                <p className="text-sm">Select a patient to start messaging</p>
              </div>
            )}
          </div>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
