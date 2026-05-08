import { create } from 'zustand';
import type { Device } from '@/lib/types/device';
import { apiClient } from '@/lib/api/client';

interface DeviceStore {
  devices: Device[];
  isLoading: boolean;
  error: string | null;
  fetchDevices: () => Promise<void>;
  getById: (id: string) => Device | undefined;
}

export const useDeviceStore = create<DeviceStore>((set, get) => ({
  devices: [],
  isLoading: false,
  error: null,

  fetchDevices: async () => {
    set({ isLoading: true, error: null });
    try {
      const devices = await apiClient.getDevices();
      set({ devices, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  getById: (id) => get().devices.find((d) => d.id === id),
}));
