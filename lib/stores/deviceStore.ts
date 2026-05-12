import { create } from 'zustand';
import type { Device } from '@/lib/types/device';
import { apiClient } from '@/lib/api/client';

interface DeviceStore {
  devices: Device[];
  isLoading: boolean;
  error: string | null;
  fetchDevices: () => Promise<void>;
  getById: (id: string) => Device | undefined;
  /** Mark a device as connected in the local store without a full fetch. */
  markDeviceConnected: (deviceId: string) => void;
  /**
   * If the device is not found in the store, trigger a full refresh once.
   * Subsequent calls for the same unknown device are no-ops until the store refreshes.
   */
  refreshIfUnknown: (deviceId: string) => void;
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

  markDeviceConnected: (deviceId) => {
    set((state) => ({
      devices: state.devices.map((d) =>
        d.id === deviceId ? { ...d, status: 'connected' as Device['status'] } : d,
      ),
    }));
  },

  refreshIfUnknown: (deviceId) => {
    const exists = get().devices.some((d) => d.id === deviceId);
    if (!exists && !get().isLoading) {
      get().fetchDevices();
    }
  },
}));
