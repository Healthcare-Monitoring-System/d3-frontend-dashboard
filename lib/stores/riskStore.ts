import { create } from 'zustand';
import type { PatientRisk } from '@/lib/types/risk';

interface RiskStore {
  risks: Record<string, PatientRisk>;
  setRisk: (data: PatientRisk) => void;
  setRisks: (data: PatientRisk[]) => void;
  getRisk: (patientId: string) => PatientRisk | undefined;
}

export const useRiskStore = create<RiskStore>((set, get) => ({
  risks: {},

  setRisk: (data) =>
    set((s) => ({ risks: { ...s.risks, [data.patientId]: data } })),

  setRisks: (data) => {
    const incoming: Record<string, PatientRisk> = {};
    for (const r of data) incoming[r.patientId] = r;
    set((s) => ({ risks: { ...s.risks, ...incoming } }));
  },

  getRisk: (patientId) => get().risks[patientId],
}));
