import { create } from 'zustand';
import type { Doctor } from '@/lib/types/staff';
import { apiClient } from '@/lib/api/client';

interface DoctorStore {
  doctors: Doctor[];
  isLoading: boolean;
  error: string | null;
  fetchDoctors: () => Promise<void>;
  getById: (id: string) => Doctor | undefined;
}

export const useDoctorStore = create<DoctorStore>((set, get) => ({
  doctors: [],
  isLoading: false,
  error: null,

  fetchDoctors: async () => {
    set({ isLoading: true, error: null });
    try {
      const doctors = await apiClient.getDoctors();
      set({ doctors, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  getById: (id) => get().doctors.find((d) => d.id === id),
}));
