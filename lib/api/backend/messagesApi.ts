import type { Message } from '@/lib/stores/messageStore';
import { apiFetch } from './http';

/** Doctor: get all messages sent to a specific patient (oldest → newest). */
export function getMessagesForPatient(patientId: string): Promise<Message[]> {
  return apiFetch<Message[]>(`/messages?patientId=${encodeURIComponent(patientId)}`);
}

/** Patient: get all messages received (oldest → newest). */
export function getMyMessages(patientId: string): Promise<Message[]> {
  return apiFetch<Message[]>(`/messages/mine?patientId=${encodeURIComponent(patientId)}`);
}

/** Doctor: send a message to a patient. */
export function sendMessage(
  patientId: string,
  note: string,
  doctorId: string,
): Promise<Message> {
  return apiFetch<Message>('/messages', {
    method: 'POST',
    body: JSON.stringify({ patientId, note, doctorId }),
  });
}

/** Patient: mark a single message as read. */
export function markMessageRead(id: string): Promise<void> {
  return apiFetch<void>(`/messages/${encodeURIComponent(id)}/read`, { method: 'PATCH' });
}

/** Patient: mark all messages as read. */
export function markAllMessagesRead(patientId: string): Promise<void> {
  return apiFetch<void>('/messages/read-all', {
    method: 'POST',
    body: JSON.stringify({ patientId }),
  });
}
