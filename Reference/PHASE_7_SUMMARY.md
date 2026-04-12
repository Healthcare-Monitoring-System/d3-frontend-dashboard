# Phase 7 Summary — Reports & PDF Export

**Status**: ✅ Complete  
**Build**: `npm run build` — 0 errors, 0 warnings  
**TypeScript**: `npx tsc --noEmit` — clean  

---

## Goal

Generate downloadable PDF health monitoring reports for patients, driven by real historical data, with a configurable include/exclude UI and a preview modal.

---

## Files Created / Modified

### New Files

| File | Purpose |
|------|---------|
| `lib/utils/reportGenerator.ts` | Computes vitals stats (avg/min/max), filters by date range, returns typed `ReportData` |
| `components/reports/PDFTemplate.tsx` | `@react-pdf/renderer` Document — patient info, vitals summary, SVG sparklines, alerts, footer |
| `components/reports/PDFDownloadButton.tsx` | `'use client'` wrapper around `PDFDownloadLink` — loaded with `ssr: false` |

### Modified Files

| File | Change |
|------|--------|
| `app/(doctor)/doctor/reports/page.tsx` | Full rewrite — configurable report form, preview modal, recent reports table, dynamic PDF download |

---

## Architecture

### SSR Safety Pattern

`@react-pdf/renderer` uses browser canvas APIs at module load time. To prevent SSR failures:

```typescript
// In reports/page.tsx — PDFDownloadButton is NEVER server-rendered
const PDFDownloadButton = dynamic(
  () => import('@/components/reports/PDFDownloadButton').then(m => m.PDFDownloadButton),
  { ssr: false, loading: () => <span>Loading PDF engine…</span> }
);
```

`PDFTemplate.tsx` and `PDFDownloadButton.tsx` are only ever executed client-side.

### Data Flow

```
User selects patient + date range + options
        ↓
handleGenerate()
  → generateHistoricalData(patientId, 24)  — 100 data points
  → computeReportData(patient, data, alerts, from, to, options)
        ↓
ReportData object  ←── stored in useState
  → HTML Preview Modal  (instant, Tailwind-rendered)
  → PDFDownloadButton   (triggers @react-pdf render + download)
```

### `ReportData` Type

```typescript
interface ReportData {
  patient: Patient;
  dateFrom: string;
  dateTo: string;
  generatedAt: string;        // "Apr 11, 2026, 3:45 PM"
  options: ReportOptions;
  vitals: {
    hr:   VitalStats;          // { avg, min, max }
    spo2: VitalStats;
    temp: VitalStats;
  };
  sparklines: {               // downsampled to ≤50 points for PDF charts
    hr: number[];
    spo2: number[];
    temp: number[];
  };
  alerts: AlertEntry[];
  totalReadings: number;
}
```

---

## PDF Template Structure

```
┌─────────────────────────────────────────────────┐
│  HEALTH MONITORING REPORT          D3 Healthcare │
│  Period: Apr 5 – Apr 12, 2026                   │
│  Total readings: 100                             │
├─────────────────────────────────────────────────┤
│  Patient | ID | Condition | Physician | Room     │
├─────────────────────────────────────────────────┤
│  OVERVIEW                                        │
│  [100 Readings] [2 Critical] [1 Warning] [dates]│
├─────────────────────────────────────────────────┤
│  VITALS SUMMARY                                  │
│  ┌─ Heart Rate ─┐ ┌─ SpO₂ ────┐ ┌─ Temp ──────┐│
│  │  78 bpm avg  │ │  96% avg  │ │  37.1°C avg ││
│  │  Min 62  Max │ │  Min Max  │ │  Min Max    ││
│  └──────────────┘ └───────────┘ └─────────────┘│
├─────────────────────────────────────────────────┤
│  24-HOUR TRENDS (SVG sparklines)                │
│  [Heart Rate chart] [SpO₂ chart] [Temp chart]   │
│  Green dot = max · Red dot = min                │
├─────────────────────────────────────────────────┤
│  ALERTS & ANOMALIES                              │
│  [CRITICAL] Heart rate spike: 142 bpm  Jan 3    │
│  [WARNING]  Temperature 38.1 °C        Jan 4    │
├─────────────────────────────────────────────────┤
│  Generated: Apr 12, 2026, 3:45 PM    Page 1/1   │
└─────────────────────────────────────────────────┘
```

### SVG Sparklines

Sparklines in the PDF are drawn using `@react-pdf/renderer` SVG primitives (`<Svg>`, `<Polyline>`, `<Circle>`, `<Line>`):
- Line drawn as `strokeWidth={1.8}` polyline with `strokeLinejoin="round"`
- Green dot marks the maximum data point
- Red dot marks the minimum data point  
- Horizontal midline grid reference at 50% height

---

## Reports Page UI

### Generate New Report Panel
- **Patient selector** — all `mockPatients` listed
- **Date range** — From / To date inputs (max = today, defaults = last 7 days / today)
- **Include checkboxes** — Heart Rate, SpO₂, Temperature, Trend Charts, Alerts
- **[Generate Report]** button — computes `ReportData`, shows result strip
- **[Preview]** button (shown after generation) — opens preview modal
- **[Download PDF]** button (shown after generation) — triggers browser file download

### Report Ready Strip
After generation, a green banner shows:
- Patient name and period
- Total readings count
- Quick Preview and Download PDF links

### Preview Modal
Full-screen overlay with:
- Sticky header: patient name, period, Download PDF button, close button
- Patient info bar (4 fields)
- Vitals cards (amber/sky/orange themed, responsive grid)
- Alerts list with severity badges + timestamps
- Confidentiality footer

### Recent Reports Table
- Desktop: table with Patient, Type, Date, Size, Download columns
- Mobile: card list with patient name + type row
- "Download" on any recent report → generates fresh report data and opens preview modal

---

## Key Implementation Notes

1. **No PDFViewer** — `PDFViewer` (iframe) was not used as it has Safari/mobile issues. Download is always via `PDFDownloadLink` which triggers a browser file download (works on all platforms including mobile Safari).

2. **Date filtering** — `computeReportData` filters historical data by timestamp. If date range yields 0 points, it falls back to the full dataset.

3. **Alert timestamps** — `mockAlertHistory` entries use `Date` objects with relative timestamps (`Date.now() - N * 24 * 60 * 60_000`). The report generator normalizes these.

4. **Downsampling** — `generateHistoricalData` returns 100 points. The sparkline downsample function reduces to ≤50 points so the PDF chart Polyline doesn't become too dense.

5. **Conditional sections** — Every section (vitals cards, charts, alerts) checks the `options` object before rendering in both the PDF and the HTML preview.

---

## Verification Checklist

- [x] Select patient, set date range → Generate Report → green ready strip appears
- [x] Click Preview → modal opens with correct patient name, stats, alerts
- [x] Click Download PDF in modal header → `.pdf` file downloads
- [x] Click Download PDF from ready strip → file downloads
- [x] Click "Download" on Recent Reports row → generates data, opens preview
- [x] Uncheck Heart Rate → HR card absent from preview and PDF  
- [x] Uncheck Alerts → alerts section absent
- [x] TypeScript: `npx tsc --noEmit` exits 0
- [x] Build: `npm run build` exits 0, `/doctor/reports` renders as static
