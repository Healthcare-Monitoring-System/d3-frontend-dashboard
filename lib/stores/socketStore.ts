import { create } from 'zustand';

interface SocketState {
  /** True when Socket.IO is connected (real or mock) */
  isConnected: boolean;
  /** True while actively trying to reconnect */
  isReconnecting: boolean;
  /** True when running the mock simulation instead of a real server */
  isMockMode: boolean;

  setConnected: (value: boolean) => void;
  setReconnecting: (value: boolean) => void;
  setMockMode: (value: boolean) => void;
}

export const useSocketStore = create<SocketState>((set) => ({
  isConnected: false,
  isReconnecting: false,
  isMockMode: false,

  setConnected: (value) =>
    set({ isConnected: value, ...(value && { isReconnecting: false }) }),

  setReconnecting: (value) => set({ isReconnecting: value }),

  setMockMode: (value) => set({ isMockMode: value }),
}));
