import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from '@/lib/stores/authStore';
import { useVitalStore } from '@/lib/stores/vitalStore';
import { useAlertStore } from '@/lib/stores/alertStore';
import type { VitalUpdate } from '@/lib/stores/vitalStore';
import type { AlertPayload } from '@/lib/stores/alertStore';

/**
 * Integration tests for the auth → vitals → alerts flow.
 * Verifies that stores work together as they would during a live session.
 */
describe('Auth + Vitals + Alerts Integration', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, token: null, isAuthenticated: false, isLoading: false });
    useVitalStore.setState({ vitals: {}, history: {} });
    useAlertStore.setState({ alerts: [] });
  });

  it('simulates a doctor login → receive vitals → receive alert flow', () => {
    // 1. Doctor logs in
    useAuthStore.setState({
      user: {
        id: 'D001',
        name: 'Dr. Smith',
        email: 'doctor@test.com',
        role: 'doctor',
      },
      token: 'mock-jwt-doctor',
      isAuthenticated: true,
    });

    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().user?.role).toBe('doctor');

    // 2. Vital updates arrive for a patient
    const vitalUpdate: VitalUpdate = {
      patientId: 'P001',
      pulse_rate: 120,
      spo2: 89,
      temperature: 38.5,
      motion_data: { acc: { x: 0, y: 0, z: 9.81 }, gyro: { x: 0, y: 0, z: 0 } },
      timestamp: Date.now(),
    };

    useVitalStore.getState().updateVital(vitalUpdate);

    const latestVital = useVitalStore.getState().vitals['P001'];
    expect(latestVital.pulse_rate).toBe(120);
    expect(latestVital.spo2).toBe(89);

    // 3. A critical alert fires for the same patient
    const alertPayload: AlertPayload = {
      patientId: 'P001',
      patientName: 'John Doe',
      message: 'SpO2 dropped below 90%',
      severity: 'critical',
    };

    useAlertStore.getState().addAlert(alertPayload);
    const alerts = useAlertStore.getState().alerts;
    expect(alerts).toHaveLength(1);
    expect(alerts[0].severity).toBe('critical');
    expect(alerts[0].acknowledged).toBe(false);

    // 4. Doctor acknowledges the alert
    useAlertStore.getState().acknowledge(alerts[0].id);
    expect(useAlertStore.getState().alerts[0].acknowledged).toBe(true);

    // 5. Vitals continue streaming (history grows)
    for (let i = 0; i < 5; i++) {
      useVitalStore.getState().updateVital({
        ...vitalUpdate,
        pulse_rate: 80 + i,
        timestamp: Date.now() + i * 2000,
      });
    }
    expect(useVitalStore.getState().history['P001']).toHaveLength(6); // 1 original + 5 new

    // 6. Doctor logs out
    useAuthStore.getState().logout();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('handles multiple patients with independent vital streams', () => {
    const makeVital = (pid: string, hr: number): VitalUpdate => ({
      patientId: pid,
      pulse_rate: hr,
      spo2: 97,
      temperature: 36.8,
      motion_data: { acc: { x: 0, y: 0, z: 9.81 }, gyro: { x: 0, y: 0, z: 0 } },
      timestamp: Date.now(),
    });

    useVitalStore.getState().updateVital(makeVital('P001', 72));
    useVitalStore.getState().updateVital(makeVital('P002', 95));
    useVitalStore.getState().updateVital(makeVital('P001', 75));

    const state = useVitalStore.getState();
    expect(state.vitals['P001'].pulse_rate).toBe(75); // latest
    expect(state.vitals['P002'].pulse_rate).toBe(95);
    expect(state.history['P001']).toHaveLength(2);
    expect(state.history['P002']).toHaveLength(1);
  });
});
