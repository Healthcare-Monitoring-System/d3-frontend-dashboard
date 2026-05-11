import { create } from 'zustand';
import type { Patient } from '@/lib/types/patient';
import { apiClient } from '@/lib/api/client';

interface PatientStore {
  patients: Patient[];
  isLoading: boolean;
  error: string | null;
  fetchPatients: (doctorId?: string, userId?: string) => Promise<void>;
  getById: (id: string) => Patient | undefined;
}

export const usePatientStore = create<PatientStore>((set, get) => ({
  patients: [],
  isLoading: false,
  error: null,

  fetchPatients: async (doctorId?: string, userId?: string) => {
    set({ isLoading: true, error: null });
    try {
      const patients = await apiClient.getPatients(doctorId, userId);
      set({ patients, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  getById: (id) => get().patients.find((p) => p.id === id),
}));
