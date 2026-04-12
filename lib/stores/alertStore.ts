import { create } from 'zustand';

export interface LiveAlert {
  id: string;
  patientId: string;
  patientName: string;
  message: string;
  severity: 'critical' | 'warning' | 'info';
  timestamp: Date;
  acknowledged: boolean;
}

/** Payload shape for addAlert (server / mock provide this) */
export type AlertPayload = Omit<LiveAlert, 'id' | 'timestamp' | 'acknowledged'>;

interface AlertStore {
  /** Newest-first list of live alerts, capped at 50 */
  alerts: LiveAlert[];
  addAlert: (data: AlertPayload) => void;
  acknowledge: (id: string) => void;
  clear: () => void;
}

export const useAlertStore = create<AlertStore>((set) => ({
  alerts: [],

  addAlert: (data) =>
    set((state) => ({
      alerts: [
        {
          ...data,
          id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: new Date(),
          acknowledged: false,
        },
        ...state.alerts,
      ].slice(0, 50),
    })),

  acknowledge: (id) =>
    set((state) => ({
      alerts: state.alerts.map((a) =>
        a.id === id ? { ...a, acknowledged: true } : a,
      ),
    })),

  clear: () => set({ alerts: [] }),
}));
