import { create } from 'zustand';

export interface Message {
  id: string;
  patientId: string;
  doctorId: string | null;
  doctorName: string | null;
  note: string;
  createdAt: string;
}

interface MessageStore {
  messages: Message[];
  unreadCount: number;
  addMessage: (msg: Message) => void;
  setMessages: (msgs: Message[]) => void;
  markAllRead: () => void;
  incrementUnread: () => void;
}

export const useMessageStore = create<MessageStore>((set) => ({
  messages: [],
  unreadCount: 0,
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  setMessages: (msgs) => set({ messages: msgs }),
  markAllRead: () => set({ unreadCount: 0 }),
  incrementUnread: () => set((s) => ({ unreadCount: s.unreadCount + 1 })),
}));
