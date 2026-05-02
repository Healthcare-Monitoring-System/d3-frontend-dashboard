import { create } from 'zustand';
import type { Patient } from '@/lib/types/patient';
import { apiClient } from '@/lib/api/client';

interface PatientStore {
  patients: Patient[];
  isLoading: boolean;
  error: string | null;
  fetchPatients: () => Promise<void>;
  getById: (id: string) => Patient | undefined;
  /** Called by vitalStore when a realtime reading arrives with a new overall_status */
  setPatientStatus: (patientId: string, overall_status: string) => void;
}

function toStatus(raw: string): Patient['status'] {
  if (raw === 'critical') return 'critical';
  if (raw === 'warning') return 'warning';
  return 'normal';
}

export const usePatientStore = create<PatientStore>((set, get) => ({
  patients: [],
  isLoading: false,
  error: null,

  fetchPatients: async () => {
    set({ isLoading: true, error: null });
    try {
      const patients = await apiClient.getPatients();
      set({ patients, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  getById: (id) => get().patients.find((p) => p.id === id),

  setPatientStatus: (patientId, overall_status) =>
    set((state) => ({
      patients: state.patients.map((p) =>
        p.id === patientId ? { ...p, status: toStatus(overall_status) } : p
      ),
    })),
}));
