# Phase Audit Summary — Phases 1–6 Cleanup

**Objective**: Full codebase audit across all Phase 1–6 work. Identify and eliminate duplicates, align shared logic, enforce best practices, and improve performance.

**Build Status after audit**: ✅ `npm run build` — 0 errors, 0 warnings  
**TypeScript**: ✅ `npx tsc --noEmit` — clean

---

## Issues Found (21 total across 4 severity levels)

### 🔴 Critical

| # | Issue | Files Affected |
|---|-------|---------------|
| 1 | `getInitials()` defined locally in 2 components instead of importing from `lib/utils/getInitials` | `UserMenu.tsx`, `PatientCard.tsx` |
| 2 | `toVitalData()` duplicated in 3 page files | `doctor/patients/[id]/page.tsx`, `patient/dashboard/page.tsx`, `doctor/patients/[id]/history/...` |
| 3 | `ROLE_HOME` defined 4× inline across routing files | `useAuth.ts`, `RoleLayout.tsx`, `login/page.tsx`, `app/page.tsx` |
| 4 | `getVitalStatus()` in VitalsGrid used divergent hardcoded thresholds vs `VITAL_THRESHOLDS` (e.g. HR critical at >100 instead of >120) | `VitalsGrid.tsx` |

### 🟠 High

| # | Issue | Files Affected |
|---|-------|---------------|
| 5 | `StatCard` component defined independently in 2 page files with different prop shapes | `admin/dashboard/page.tsx`, `doctor/dashboard/page.tsx` |
| 6 | `mockReports` array defined in 3 page files with partially overlapping data | `doctor/patients/[id]/history/page.tsx`, `patient/my-health/page.tsx`, `doctor/reports/page.tsx` |
| 7 | Alert history mock data duplicated in 2 page files | `doctor/patients/[id]/history/page.tsx`, `patient/my-health/page.tsx` |
| 8 | `MockDoctor` interface defined inline inside `mockData.ts` instead of in `lib/types/` | `lib/api/mock/mockData.ts` |
| 9 | `DEFAULT_THRESHOLDS` in admin settings had values that contradicted `VITAL_THRESHOLDS` (hrCritical: 130 vs actual 120) | `admin/settings/page.tsx` |
| 10 | `SoundSettings.tsx` reimplemented `playTestSound` locally with `(window as any).webkitAudioContext` instead of using `lib/utils/sound` | `SoundSettings.tsx` |

### 🟡 Medium

| # | Issue | Files Affected |
|---|-------|---------------|
| 11 | `login/page.tsx` called `useAuthStore.setState` directly instead of `useAuth().login()` | `login/page.tsx` |
| 12 | `TypeScript any` in `validators.ts` (`isRequired(value: any)`) | `lib/utils/validators.ts` |
| 13 | `initSpark()` pattern called `generateHistoricalData` 3× separately — 300 data-point operations on mount | `patient/dashboard/page.tsx` |
| 14 | Hardcoded hex colors in `AuthNavButtons` (not using Tailwind theme tokens) | `AuthNavButtons.tsx` |
| 15 | Sidebar reimplemented theme toggle manually instead of using `<ThemeToggle />` component | `Sidebar.tsx` |

### 🔵 Low

| # | Issue | Files Affected |
|---|-------|---------------|
| 16 | `ALL_LOGS` defined in audit-logs page (should use shared `mockData`) | `admin/audit-logs/page.tsx` |
| 17 | `STATUS_CONFIG` duplicated in patient dashboard and patient my-health page | Multiple |
| 18 | `VitalCard`, `AlertItem`, `LiveIndicator`, `StatusBadge`, `SparkLine` missing `React.memo` | 5 component files |
| 19 | `MockDoctor` type alias not exported from types directory | `lib/types/` |
| 20 | Admin audit-logs `ALL_LOGS.length` reference left after data moved to mockData | `admin/audit-logs/page.tsx` |
| 21 | Doctor `[id]/page.tsx` had residual local `function toVitalData` after import fix | `doctor/patients/[id]/page.tsx` |

---

## Fixes Applied (27 changes)

### New Files Created

| File | Purpose |
|------|---------|
| `lib/utils/vitals.ts` | Shared `toVitalData()` — was duplicated in 3 pages |
| `lib/types/staff.ts` | `Doctor` interface — was `MockDoctor` inline in mockData |
| `components/ui/StatCard.tsx` | Shared stat card component replacing 2 different inline definitions |

### `lib/utils/constants.ts` — Updated
- Added `export const ROLE_HOME` mapping roles to home routes
- All 4 previous inline definitions removed from consuming files

### `lib/api/mock/mockData.ts` — Updated
- `import { Doctor } from '@/lib/types/staff'`
- `MockDoctor` changed to `export type MockDoctor = Doctor` (backward-compatible alias)
- Added `export const mockAlertHistory` (5 entries) — shared by doctor history + patient my-health
- Added `export const mockReports` (4 entries with `patientId`) — shared by history pages
- Added `export const mockAuditLogs` (12 entries, Apr 7–11) — shared by admin audit-logs page

### Components Fixed

| Component | Fix |
|-----------|-----|
| `components/layout/UserMenu.tsx` | Removed local `getInitials()`, added import from `lib/utils/getInitials` |
| `components/medical/PatientCard.tsx` | Removed local `getInitials()`, added import |
| `components/medical/VitalsGrid.tsx` | Removed divergent local `getVitalStatus`, added import from mockData, now uses `VITAL_THRESHOLDS` |
| `components/notifications/SoundSettings.tsx` | Removed local `playTestSound` reimplementation with `(window as any)`, imports from `lib/utils/sound` |
| `components/layout/Sidebar.tsx` | Removed manual theme toggle block (useThemeStore + button), replaced with `<ThemeToggle />` |
| `components/ui/VitalCard.tsx` | Wrapped with `React.memo` |
| `components/ui/StatusBadge.tsx` | Wrapped with `React.memo` |
| `components/layout/LiveIndicator.tsx` | Wrapped with `React.memo` |
| `components/medical/AlertItem.tsx` | Wrapped with `React.memo` |
| `components/charts/SparkLine.tsx` | Wrapped with `React.memo` |

### Pages Fixed

| Page | Fix |
|------|-----|
| `hooks/useAuth.ts` | Removed local `ROLE_HOME`, imports from constants |
| `components/layout/RoleLayout.tsx` | Removed local `ROLE_HOME`, imports from constants |
| `app/(auth)/login/page.tsx` | Removed local `ROLE_HOME`, imports from constants |
| `app/page.tsx` | Removed inline `roleHome` object, uses `ROLE_HOME` from constants |
| `app/(doctor)/doctor/patients/[id]/page.tsx` | Removed local `toVitalData` function (×2 instances), imports from `lib/utils/vitals` |
| `app/(patient)/patient/dashboard/page.tsx` | Removed local `toVitalData`, imports from `lib/utils/vitals`; **Performance**: `initSpark()` refactored from 3× `generateHistoricalData` calls to single tuple state |
| `app/(admin)/admin/dashboard/page.tsx` | Removed local `StatCard`, imports from `components/ui/StatCard` |
| `app/(doctor)/doctor/dashboard/page.tsx` | Removed local `StatCard`, imports from `components/ui/StatCard` |
| `app/(admin)/admin/audit-logs/page.tsx` | Removed local `ALL_LOGS` (12 entries), imports `mockAuditLogs` from mockData |
| `app/(doctor)/doctor/patients/[id]/history/page.tsx` | Removed local `historyAlerts` + `mockReports`, imports `mockAlertHistory` + `mockReports` from mockData |
| `app/(patient)/patient/my-health/page.tsx` | Removed local `myAlerts` + `myReports`, imports `mockAlertHistory` + `mockReports` from mockData |
| `app/(admin)/admin/settings/page.tsx` | `DEFAULT_THRESHOLDS` now derived from `VITAL_THRESHOLDS` — values aligned (hrCritical: 120, tempCritical: 39.0) |
| `lib/utils/validators.ts` | `isRequired(value: any)` → `isRequired(value: unknown)` |

---

## Performance Improvements

### Patient Dashboard — sparkline initialisation
**Before**: 3 separate `generateHistoricalData` calls on mount (300 total data points generated)
```typescript
const [hrSparkData, setHrSpark] = useState(() => generateHistoricalData(id, 24)...);
const [spo2SparkData, setSpo2Spark] = useState(() => generateHistoricalData(id, 24)...);
const [tempSparkData, setTempSpark] = useState(() => generateHistoricalData(id, 24)...);
```

**After**: Single call, split into tuple state (100 data points generated once)
```typescript
const [[hrSparkData, spo2SparkData, tempSparkData], setSparkArrays] = useState(() => {
  const hist = generateHistoricalData(patient.id, 24).filter((_, i) => i % 4 === 0);
  return [hist.map(d => d.pulse_rate), hist.map(d => d.spo2), hist.map(d => d.temperature)];
});
```

### React.memo on live-polling components
5 pure display components that receive props from a 2-second polling interval are now memoised. This prevents re-rendering components whose props did not change during each poll cycle:
- `VitalCard` — renders vital value + status + trend
- `StatusBadge` — renders patient status label + icon
- `LiveIndicator` — renders connection dot
- `AlertItem` — renders individual alert rows
- `SparkLine` — renders SVG mini chart

---

## Architecture State After Audit

### Single Source of Truth — Confirmed
| Data | Single Source |
|------|--------------|
| Role → home route mapping | `lib/utils/constants.ts` → `ROLE_HOME` |
| Vital threshold values | `lib/types/vital.ts` → `VITAL_THRESHOLDS` |
| Patient initials logic | `lib/utils/getInitials.ts` |
| VitalReading → VitalData transform | `lib/utils/vitals.ts` → `toVitalData()` |
| Sound playback | `lib/utils/sound.ts` → `playTestSound()` |
| Alert history mock data | `lib/api/mock/mockData.ts` → `mockAlertHistory` |
| Reports mock data | `lib/api/mock/mockData.ts` → `mockReports` |
| Audit log mock data | `lib/api/mock/mockData.ts` → `mockAuditLogs` |
| Doctor entity type | `lib/types/staff.ts` → `Doctor` |
| Stat card UI | `components/ui/StatCard.tsx` |
| Theme toggle UI | `components/layout/ThemeToggle.tsx` |

### Zustand Stores — Confirmed Correct Usage
- `useAuthStore` — accessed via `useAuth()` hook wrapper (not direct `.setState` after login fix)
- `useThemeStore` — accessed only via `ThemeToggle` component and `ThemeProvider`; Sidebar manual usage removed

---

## Files Added (Phase Audit)

```
lib/
  utils/
    vitals.ts          ← shared toVitalData()
  types/
    staff.ts           ← Doctor interface
components/
  ui/
    StatCard.tsx       ← shared stat card (admin + doctor)
Reference/
  PHASE_AUDIT_SUMMARY.md   ← this file
```
