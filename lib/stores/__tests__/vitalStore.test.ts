import { describe, it, expect, beforeEach } from 'vitest';
import { useVitalStore } from '../vitalStore';
import type { VitalUpdate } from '../vitalStore';

const makeVital = (patientId: string, pulse = 78): VitalUpdate => ({
  patientId,
  pulse_rate: pulse,
  spo2: 97,
  temperature: 36.8,
  motion_data: { acc: { x: 0, y: 0, z: 9.81 }, gyro: { x: 0, y: 0, z: 0 } },
  timestamp: Date.now(),
});

describe('vitalStore', () => {
  beforeEach(() => {
    useVitalStore.setState({ vitals: {}, history: {} });
  });

  it('starts with empty vitals and history', () => {
    const state = useVitalStore.getState();
    expect(state.vitals).toEqual({});
    expect(state.history).toEqual({});
  });

  it('updateVital stores the latest reading', () => {
    const vital = makeVital('P001');
    useVitalStore.getState().updateVital(vital);

    expect(useVitalStore.getState().vitals['P001']).toEqual(vital);
  });

  it('updateVital appends to history', () => {
    const v1 = makeVital('P001', 70);
    const v2 = makeVital('P001', 80);
    const store = useVitalStore.getState();

    store.updateVital(v1);
    store.updateVital(v2);

    const history = useVitalStore.getState().history['P001'];
    expect(history).toHaveLength(2);
    expect(history[0].pulse_rate).toBe(70);
    expect(history[1].pulse_rate).toBe(80);
  });

  it('caps history at 300 entries', () => {
    for (let i = 0; i < 310; i++) {
      useVitalStore.getState().updateVital(makeVital('P001', 60 + i));
    }
    expect(useVitalStore.getState().history['P001']).toHaveLength(300);
  });

  it('clearHistory empties a patient history', () => {
    useVitalStore.getState().updateVital(makeVital('P001'));
    useVitalStore.getState().clearHistory('P001');

    expect(useVitalStore.getState().history['P001']).toEqual([]);
  });
});
