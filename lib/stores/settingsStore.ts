import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  soundEnabled: boolean;
  alertVolume: number; // 0–100
  setSoundEnabled: (v: boolean) => void;
  setAlertVolume: (v: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      soundEnabled: true,
      alertVolume: 75,
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setAlertVolume: (alertVolume) => set({ alertVolume }),
    }),
    { name: 'medicare-settings' }
  )
);
