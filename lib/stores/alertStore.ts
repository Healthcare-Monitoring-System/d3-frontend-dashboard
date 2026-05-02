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
  /** Count of unacknowledged alerts — kept in sync by every mutating action */
  unacknowledgedCount: number;
  addAlert: (data: AlertPayload) => void;
  acknowledge: (id: string) => void;
  /** Replace the full list (called on initial load from DB) */
  setAlerts: (alerts: LiveAlert[]) => void;
  clear: () => void;
}

export const useAlertStore = create<AlertStore>((set) => ({
  alerts: [],
  unacknowledgedCount: 0,

  addAlert: (data) =>
    set((state) => {
      const updated = [
        {
          ...data,
          id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: new Date(),
          acknowledged: false,
        },
        ...state.alerts,
      ].slice(0, 50);
      return {
        alerts: updated,
        unacknowledgedCount: updated.filter((a) => !a.acknowledged).length,
      };
    }),

  acknowledge: (id) =>
    set((state) => {
      const updated = state.alerts.map((a) =>
        a.id === id ? { ...a, acknowledged: true } : a,
      );
      return {
        alerts: updated,
        unacknowledgedCount: updated.filter((a) => !a.acknowledged).length,
      };
    }),

  setAlerts: (alerts) =>
    set({
      alerts,
      unacknowledgedCount: alerts.filter((a) => !a.acknowledged).length,
    }),

  clear: () => set({ alerts: [], unacknowledgedCount: 0 }),
}));
