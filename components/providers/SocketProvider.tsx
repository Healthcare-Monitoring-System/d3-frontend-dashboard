'use client';

/**
 * SocketProvider — client-only component that bootstraps real-time data.
 *
 * Mode selection (checked in order):
 *  1. NEXT_PUBLIC_SOCKETIO_URL is set  → real Socket.IO server
 *  2. NEXT_PUBLIC_SUPABASE_URL is set  → Supabase Realtime (postgres_changes)
 */

import { useEffect } from 'react';
import { connectSocket, disconnectSocket } from '@/lib/socketio/client';
import { setupSocketHandlers } from '@/lib/socketio/handlers';
import { useAuthStore } from '@/lib/stores/authStore';
import { useVitalStore } from '@/lib/stores/vitalStore';
import { useAlertStore } from '@/lib/stores/alertStore';
import { usePatientStore } from '@/lib/stores/patientStore';
import { useSocketStore } from '@/lib/stores/socketStore';
import { supabase } from '@/lib/supabase';
import type { VitalUpdate } from '@/lib/stores/vitalStore';

const HAS_SOCKETIO = Boolean(process.env.NEXT_PUBLIC_SOCKETIO_URL?.trim());
const HAS_SUPABASE = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim());

// Cache device_id → patient_id to avoid repeated DB lookups
const devicePatientCache = new Map<string, string>();

async function resolvePatientId(row: VitalsReadingPayload): Promise<string | null> {
  if (row.patient_id) return String(row.patient_id);
  if (!row.device_id) return null;

  if (devicePatientCache.has(row.device_id)) {
    return devicePatientCache.get(row.device_id)!;
  }

  const { data } = await supabase
    .from('patient_device_assignments')
    .select('patient_id')
    .eq('device_id', row.device_id)
    .limit(1)
    .single();

  const pid = (data as { patient_id: number } | null)?.patient_id;
  if (!pid) return null;
  const result = String(pid);
  devicePatientCache.set(row.device_id, result);
  return result;
}

// ── Supabase row shapes ────────────────────────────────────────────────────

interface VitalsReadingPayload {
  id: number;
  patient_id: number | null;
  device_id: string | null;
  ts: string;
  pulse: number;
  blood_oxygen: number;
  temperature: number;
  is_falling: boolean;
  is_moving: boolean;
  contact_ok: boolean | null;
  hr_status: string | null;
  spo2_status: string | null;
  temp_status: string | null;
  overall_status: string | null;
  risk_score: number | null;
}

interface AlertPayload {
  id: number;
  patient_id: number;
  ts: string;
  severity: string;
  reason: string;
  acknowledged: boolean;
}

// ── Mappers ────────────────────────────────────────────────────────────────

function mapVital(row: VitalsReadingPayload): VitalUpdate {
  return {
    patientId: String(row.patient_id),
    timestamp: new Date(row.ts).getTime(),
    temperature: row.temperature,
    spo2: row.blood_oxygen,
    pulse_rate: row.pulse,
    motion_data: { acc: { x: 0, y: 0, z: 0 }, gyro: { x: 0, y: 0, z: 0 } },
  };
}

function toSeverity(raw: string): 'critical' | 'warning' | 'info' {
  if (raw === 'critical') return 'critical';
  if (raw === 'warning') return 'warning';
  return 'info';
}

// ── Supabase Realtime setup ────────────────────────────────────────────────

const CHANNEL_NAME = 'realtime-vitals-alerts';

function startSupabaseRealtime(): () => void {
  useSocketStore.getState().setConnected(true);

  // ── Pre-load existing alerts from DB on startup ────────────────────────
  import('@/lib/api/client').then(({ apiClient }) => {
    apiClient.getAlerts().then((alerts) => {
      useAlertStore.getState().setAlerts(alerts);
    }).catch(() => { /* non-fatal — realtime will fill in new ones */ });
  });

  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  function subscribe(): () => void {
    // Remove any stale channel (prevents "cannot add callbacks after subscribe()" in StrictMode)
    supabase.getChannels().forEach((ch) => {
      if (ch.topic === `realtime:${CHANNEL_NAME}`) supabase.removeChannel(ch);
    });

    const channel = supabase
      .channel(CHANNEL_NAME)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'vitals_readings' },
        async (payload) => {
          const row = payload.new as VitalsReadingPayload;
          const patientId = await resolvePatientId(row);
          if (!patientId) return;
          useVitalStore.getState().updateVital({ ...mapVital(row), patientId });
        },
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'alerts' },
        (payload) => {
          const row = payload.new as AlertPayload;
          const patientId = String(row.patient_id);
          const patientName =
            usePatientStore.getState().patients.find((p) => p.id === patientId)?.name ?? '';
          useAlertStore.getState().insertAlert({
            id: String(row.id),
            patientId,
            patientName,
            message: row.reason,
            severity: toSeverity(row.severity),
            timestamp: new Date(row.ts),
            acknowledged: row.acknowledged,
          });
        },
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'alerts' },
        (payload) => {
          const row = payload.new as AlertPayload;
          if (row.acknowledged) {
            useAlertStore.getState().acknowledge(String(row.id));
          }
        },
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'devices' },
        (payload) => {
          const updated = payload.new as { device_id: string; connection_status: string };
          import('@/lib/stores/deviceStore').then(({ useDeviceStore }) => {
            const prev = useDeviceStore.getState().devices;
            useDeviceStore.setState({
              devices: prev.map((d) =>
                d.id === updated.device_id
                  ? { ...d, status: updated.connection_status as import('@/lib/types/device').Device['status'] }
                  : d,
              ),
            });
          });
        },
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          useSocketStore.getState().setConnected(true);
          if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
        } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
          useSocketStore.getState().setConnected(false);
          // Auto-reconnect after 3 s
          reconnectTimer = setTimeout(() => {
            supabase.removeChannel(channel);
            subscribe();
          }, 3000);
        }
      });

    return () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      supabase.removeChannel(channel);
      useSocketStore.getState().setConnected(false);
    };
  }

  return subscribe();
}

// ── Provider ───────────────────────────────────────────────────────────────

interface SocketProviderProps {
  children: React.ReactNode;
}

export function SocketProvider({ children }: SocketProviderProps) {
  useEffect(() => {
    // Mode 1: real Socket.IO
    if (HAS_SOCKETIO) {
      const cleanupHandlers = setupSocketHandlers();
      const { token } = useAuthStore.getState();
      if (token) connectSocket(token);
      return () => {
        cleanupHandlers();
        disconnectSocket();
      };
    }

    // Mode 2: Supabase Realtime
    if (HAS_SUPABASE) {
      return startSupabaseRealtime();
    }

    // Neither Socket.IO nor Supabase configured — real-time updates disabled
    console.warn(
      '[SocketProvider] No real-time transport configured. ' +
        'Set NEXT_PUBLIC_SOCKETIO_URL or NEXT_PUBLIC_SUPABASE_URL.',
    );

  // Run once on mount — deps intentionally empty
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <>{children}</>;
}
