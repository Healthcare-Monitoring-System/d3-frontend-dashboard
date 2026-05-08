import { describe, it, expect, beforeEach } from 'vitest';
import { useAlertStore } from '../alertStore';
import type { AlertPayload } from '../alertStore';

const makeAlert = (severity: 'critical' | 'warning' | 'info' = 'critical'): AlertPayload => ({
  patientId: 'P001',
  patientName: 'John Doe',
  message: `Test ${severity} alert`,
  severity,
});

describe('alertStore', () => {
  beforeEach(() => {
    useAlertStore.setState({ alerts: [] });
  });

  it('starts with empty alerts', () => {
    expect(useAlertStore.getState().alerts).toEqual([]);
  });

  it('addAlert creates an alert with id, timestamp, and acknowledged=false', () => {
    useAlertStore.getState().addAlert(makeAlert());

    const alerts = useAlertStore.getState().alerts;
    expect(alerts).toHaveLength(1);
    expect(alerts[0].id).toBeDefined();
    expect(alerts[0].timestamp).toBeInstanceOf(Date);
    expect(alerts[0].acknowledged).toBe(false);
    expect(alerts[0].severity).toBe('critical');
  });

  it('adds new alerts at the beginning (newest first)', () => {
    const store = useAlertStore.getState();
    store.addAlert(makeAlert('warning'));
    store.addAlert(makeAlert('critical'));

    const alerts = useAlertStore.getState().alerts;
    expect(alerts[0].severity).toBe('critical');
    expect(alerts[1].severity).toBe('warning');
  });

  it('caps alerts at 50', () => {
    for (let i = 0; i < 60; i++) {
      useAlertStore.getState().addAlert(makeAlert());
    }
    expect(useAlertStore.getState().alerts).toHaveLength(50);
  });

  it('acknowledge marks an alert as acknowledged', () => {
    useAlertStore.getState().addAlert(makeAlert());
    const id = useAlertStore.getState().alerts[0].id;

    useAlertStore.getState().acknowledge(id);
    expect(useAlertStore.getState().alerts[0].acknowledged).toBe(true);
  });

  it('clear removes all alerts', () => {
    useAlertStore.getState().addAlert(makeAlert());
    useAlertStore.getState().addAlert(makeAlert());
    useAlertStore.getState().clear();

    expect(useAlertStore.getState().alerts).toEqual([]);
  });
});
