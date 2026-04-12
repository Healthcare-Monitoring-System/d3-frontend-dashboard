# Phase 8 — Real-Time Socket.IO Integration

**Status**: ✅ Complete  
**Build**: `npx tsc --noEmit` → 0 errors | `npm run build` → exit 0

---

## New Files Created

| File | Purpose |
|------|---------|
| `lib/stores/vitalStore.ts` | Zustand store — `vitals` (latest per patient) + `history` (last 100 per patient), `updateVital()` |
| `lib/stores/alertStore.ts` | Zustand store — live alert feed (newest-first, cap 50), `addAlert()`, `acknowledge()` |
| `lib/stores/socketStore.ts` | Connection state — `isConnected`, `isReconnecting`, `isMockMode` |
| `lib/socketio/client.ts` | Lazy socket singleton — `getSocket()`, `connectSocket(token)`, `disconnectSocket()` — SSR-safe |
| `lib/socketio/handlers.ts` | `setupSocketHandlers()` — wires `vital-update` / `alert` / connect/disconnect events to stores |
| `lib/api/mock/mockSocketIO.ts` | `startMockSocketIO()` / `stopMockSocketIO()` — setInterval simulation: vitals every 2 s, alert every 15 s |
| `components/providers/SocketProvider.tsx` | `'use client'` provider — runs mock in dev, real socket in production |

---

## Modified Files

| File | Change |
|------|--------|
| `app/(doctor)/layout.tsx` | Wrapped children with `<SocketProvider>` |
| `app/(patient)/layout.tsx` | Wrapped children with `<SocketProvider>` |
| `components/layout/DashboardShell.tsx` | Replaced `showBanner` useState → `useSocketStore`; `ConnectionBanner` auto-appears on disconnect |
| `components/layout/Sidebar.tsx` | Imported `LiveIndicator` + `useSocketStore`; added live connection dot to sidebar footer |
| `app/(doctor)/doctor/patients/[id]/monitoring/page.tsx` | Removed local `setInterval`; subscribes to `useVitalStore(state => state.history[id])` for live 5m charts |
| `app/(doctor)/doctor/dashboard/page.tsx` | Removed inline `mockAlerts`; subscribes to `useAlertStore` with `acknowledge()` wired up |

---

## Architecture

### Data Flow
```
mockSocketIO (setInterval 2s) 
  → useVitalStore.updateVital()
      → monitoring/page.tsx (useMemo from vitalStore.history)
      → any component reading store

mockSocketIO (setInterval 15s)
  → useAlertStore.addAlert()
      → doctor/dashboard/page.tsx (liveAlerts.slice(0,4))
      → ConnectionBanner if critical + playTestSound(75)

useSocketStore (isConnected/isReconnecting)
  → DashboardShell → ConnectionBanner visibility
  → Sidebar → LiveIndicator dot (green/gray)
```

### Mock vs Real Mode
- `IS_MOCK_MODE = !process.env.NEXT_PUBLIC_SOCKETIO_URL`
- Mock: `startMockSocketIO()` seeds vitals for all 4 patients + 4 seed alerts, then streams
- Real: `connectSocket(token)` + `setupSocketHandlers()` via SocketProvider

### Key Technical Notes
- `lib/socketio/client.ts` uses `require('socket.io-client')` to avoid SSR issues (only called in `'use client'` context)
- `SocketProvider` runs `useEffect` with empty deps — executes once on client mount
- `vitalStore.history` is capped at 100 per patient via `.slice(-100)`
- `alertStore.alerts` is capped at 50 via `.slice(0, 50)`
- Monitoring page: `timeRange === '5m'` derives chart data from `vitalStore.history[id].slice(-50)`; other ranges still use `generateHistoricalData()` (unchanged)
- `ConnectionBanner` shown when `!isConnected` — auto-hides when mock starts (sets connected immediately)

### Verification Checklist
- [ ] Open `/doctor/dashboard` → Recent Alerts populated by seed alerts on load
- [ ] Open `/doctor/patients/P001/monitoring` → switch to 5m tab → chart updates every 2s live
- [ ] Sidebar shows green "Live" dot when connected
- [ ] New alert appears in dashboard every ~15s
- [ ] Stop mock (dev tools → clear interval) → sidebar shows "Offline", banner appears
