import { create } from 'zustand';
import type { D1VitalData } from '@/lib/types/vital';

/** Shape of a single vital update — matches generateVitalReading() output. */
export type VitalUpdate = D1VitalData & { patientId: string };

interface VitalStore {
  /** Latest reading per patient  (patientId → reading) */
  vitals: Record<string, VitalUpdate>;
  /** Rolling history per patient — capped at 300 entries (~5 min at 1/s, ~5h at 1/min) */
  history: Record<string, VitalUpdate[]>;
  /** Push a new reading into vitals + history */
  updateVital: (data: VitalUpdate) => void;
  /** Wipe history for one patient (e.g. when navigating away) */
  clearHistory: (patientId: string) => void;
}

export const useVitalStore = create<VitalStore>((set) => ({
  vitals: {},
  history: {},

  updateVital: (data) =>
    set((state) => ({
      vitals: { ...state.vitals, [data.patientId]: data },
      history: {
        ...state.history,
        [data.patientId]: [
          ...(state.history[data.patientId] ?? []),
          data,
        ].slice(-300),
      },
    })),

  clearHistory: (patientId) =>
    set((state) => ({
      history: { ...state.history, [patientId]: [] },
    })),
}));
