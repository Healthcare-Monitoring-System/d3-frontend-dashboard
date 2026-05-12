import { create } from 'zustand';

export interface Message {
  id: string;
  patientId: string;
  doctorId: string | null;
  doctorName: string | null;
  note: string;
  isRead: boolean;
  createdAt: string;
}

interface MessageStore {
  messages: Message[];
  unreadCount: number;
  addMessage: (msg: Message) => void;
  setMessages: (msgs: Message[]) => void;
  markMessageRead: (id: string) => void;
  markAllRead: () => void;
  incrementUnread: () => void;
}

export const useMessageStore = create<MessageStore>((set) => ({
  messages: [],
  unreadCount: 0,
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  setMessages: (msgs) => set({
    messages: msgs,
    unreadCount: msgs.filter((m) => !m.isRead).length,
  }),
  markMessageRead: (id) => set((s) => ({
    messages: s.messages.map((m) => m.id === id ? { ...m, isRead: true } : m),
    unreadCount: Math.max(0, s.unreadCount - 1),
  })),
  markAllRead: () => set((s) => ({
    messages: s.messages.map((m) => ({ ...m, isRead: true })),
    unreadCount: 0,
  })),
  incrementUnread: () => set((s) => ({ unreadCount: s.unreadCount + 1 })),
}));
