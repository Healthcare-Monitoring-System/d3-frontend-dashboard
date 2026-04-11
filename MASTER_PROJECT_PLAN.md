Here's the **complete phase-wise detailed plan for D3** - all 12 phases with actionable tasks:

---

## 🎯 **D3 PHASE-WISE IMPLEMENTATION PLAN**

### **PHASE 1: Foundation & Infrastructure Setup (Week 1)**

**Goal**: Set up project, install dependencies, configure styling, create folder structure

**Tasks**:

1. **Install Dependencies**
```bash
npm install zustand socket.io-client recharts @react-pdf/renderer date-fns clsx tailwind-merge @headlessui/react howler
npm install -D @types/node
```

2. **Create Tailwind Config** (`tailwind.config.ts`):
```typescript
export default {
  theme: {
    extend: {
      colors: {
        // D3 Healthcare Palette
        sky: { DEFAULT: '#B9D4EE', dark: '#8FBCE6', light: '#D8EAF7', pale: '#EEF6FC' },
        navy: { DEFAULT: '#2A4A6B', light: '#3D6391' },
        slate: { DEFAULT: '#4E6E8E', light: '#7A9AB5' },
        text: { primary: '#1E3A8A', secondary: '#3D6391', muted: '#8FAFC8' },
        status: {
          critical: { DEFAULT: '#EF4444', bg: '#FDF0F0' },
          warning: { DEFAULT: '#F59E0B', bg: '#FDF6ED' },
          normal: { DEFAULT: '#3FB950', bg: '#EEF9F4' }
        },
        card: { bg: 'rgba(255,255,255,0.82)', border: 'rgba(185,212,238,0.5)' }
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        heading: ['Poppins', 'serif']
      }
    }
  }
}
```

3. **Update layout.tsx** - Add fonts:
```typescript
import { DM_Sans, Poppins } from 'next/font/google'

const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans' })
const poppins = Poppins({ weight: ['400','500','600','700'], subsets: ['latin'], variable: '--font-poppins' })
```

4. **Create Folder Structure**:
```
app/
  (auth)/login/page.tsx
  (doctor)/dashboard/page.tsx, patients/page.tsx, patients/[id]/page.tsx, patients/[id]/monitoring/page.tsx, patients/[id]/history/page.tsx, reports/page.tsx, settings/page.tsx
  (patient)/dashboard/page.tsx, my-health/page.tsx, settings/page.tsx
  (admin)/dashboard/page.tsx, users/page.tsx, assignments/page.tsx, devices/page.tsx, settings/page.tsx, audit-logs/page.tsx

components/
  ui/
  layout/
  medical/
  charts/
  notifications/

lib/
  stores/authStore.ts, patientStore.ts, vitalStore.ts, alertStore.ts, deviceStore.ts, themeStore.ts
  api/mock/mockData.ts, mockApi.ts, mockSocketIO.ts
  socketio/client.ts, handlers.ts, types.ts
  utils/formatters.ts, validators.ts, constants.ts, sound.ts
  types/user.ts, patient.ts, vital.ts, device.ts, api.ts

hooks/
  useAuth.ts, useRealTimeVitals.ts, useDeviceStatus.ts, useDebounce.ts, useMediaQuery.ts

styles/themes/colors.ts, typography.ts
public/sounds/alert-critical.mp3, alert-warning.mp3
```

5. **Create Mock D1 Data Generator** (`lib/api/mock/mockData.ts`):
```typescript
export const generateVitalReading = () => ({
  timestamp: Date.now(),
  temperature: +(Math.random() * 2 + 36.5).toFixed(1), // 36.5-38.5°C
  spo2: Math.floor(Math.random() * 8 + 92), // 92-100%
  pulse_rate: Math.floor(Math.random() * 40 + 60), // 60-100 bpm
  motion_data: {
    acc: { x: +(Math.random() * 0.1).toFixed(2), y: +(Math.random() * 0.1).toFixed(2), z: 9.81 },
    gyro: { x: +(Math.random() * 0.1).toFixed(2), y: +(Math.random() * 0.1).toFixed(2), z: 0 }
  }
})

export const mockPatients = [
  { id: 'P001', name: 'John Doe', condition: 'Cardiac Monitoring', status: 'critical', assignedDoctor: 'D001' },
  // ... more patients
]
```

6. **Create `styles/themes/colors.ts`** with all D3 palette constants

**Verification**: 
- Run `npm run dev` 
- See blank page with proper fonts loaded
- No console errors
- Tailwind classes work

---

### **PHASE 2: Core Reusable Components (Week 1-2)**

**Goal**: Build component library that everyone will reuse

**Pair Programming Approach**: Split into pairs, each builds specific components

#### **Pair A: Base UI Components**

**Components to Build**:

1. **Button** (`components/ui/Button.tsx`):
```typescript
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  loading?: boolean
  children: React.ReactNode
  onClick?: () => void
}
```
- Variants: primary (navy bg), secondary (outline), ghost (transparent), danger (critical red)
- States: default, hover, active, disabled, loading (with spinner)

2. **Card** (`components/ui/Card.tsx`):
- Props: `withBorder`, `shadow`, `padding`, `className`
- Use: `bg-card-bg border border-card-border backdrop-blur-sm`

3. **Input** (`components/ui/Input.tsx`):
- Types: text, email, password (with show/hide toggle)
- States: default, focus, error, disabled
- Props: label, error, helperText, icon

4. **Badge** (`components/ui/Badge.tsx`):
- Variants: critical, warning, normal, info
- Used for status indicators

5. **Alert** (`components/ui/Alert.tsx`):
- Types: success, error, warning, info
- Dismissible option

6. **Table** (`components/ui/Table.tsx`):
- Sortable headers
- Row hover effects
- Sticky header option
- Mobile: horizontal scroll

7. **Modal** (`components/ui/Modal.tsx`):
- Backdrop with blur
- Close on outside click
- Keyboard ESC support

8. **Dropdown**, **Checkbox**, **Switch**

#### **Pair B: Layout & Medical Components**

1. **Sidebar** (`components/layout/Sidebar.tsx`):
```typescript
// Desktop: collapsible, remembers state
// Mobile: hamburger menu, slide-in from left
interface SidebarProps {
  role: 'doctor' | 'patient' | 'admin'
  currentPath: string
}
```
- Nav links based on role
- Collapse/expand button (desktop)
- Smooth animations

2. **TopBar** (`components/layout/TopBar.tsx`):
- Mobile only: hamburger icon triggers sidebar
- Logo, user menu

3. **ThemeToggle** (`components/layout/ThemeToggle.tsx`):
- Sun/moon icon
- Persists to localStorage

4. **UserMenu** (`components/layout/UserMenu.tsx`):
- Dropdown: Profile, Settings, Logout
- Shows user name, role badge

5. **LiveIndicator** (`components/layout/LiveIndicator.tsx`):
- Green pulsing dot when Socket.IO connected
- Gray when disconnected
- Shows "Connecting..." on hover

6. **VitalCard** (`components/medical/VitalCard.tsx`):
```typescript
interface VitalCardProps {
  label: string // "Heart Rate", "Oxygen Level", "Temperature"
  value: number
  unit: string // "bpm", "%", "°C"
  status: 'normal' | 'warning' | 'critical'
  trend?: 'up' | 'down' | 'stable'
  lastUpdated: Date
  isOffline?: boolean // grays out card
}
```
- Color-coded border top (green/yellow/red)
- Shows trend arrow
- Tooltip with threshold ("Normal: 60-100 bpm")

7. **VitalsGrid** (`components/medical/VitalsGrid.tsx`):
- 4-column grid (responsive to 2-col on tablet, 1-col on mobile)
- Maps vitals array to VitalCards

8. **StatusBadge** (`components/medical/StatusBadge.tsx`):
- Critical, Warning, Normal with dot + text

9. **DeviceStatusCard** (`components/medical/DeviceStatusCard.tsx`):
- Device name, type, connection status
- Last sync time

10. **PatientCard** (`components/medical/PatientCard.tsx`):
- Used in patient list
- Avatar, name, ID, status badge, last updated

11. **AlertItem** (`components/medical/AlertItem.tsx`):
- Icon, message, timestamp, severity badge

#### **Pair C: Charts & Notifications**

1. **LineChart** (`components/charts/LineChart.tsx`):
```typescript
interface LineChartProps {
  data: { timestamp: number, value: number }[]
  color: string
  areaFill?: boolean // true for area fill like reference HTML
  height?: number
}
```
- Uses Recharts
- Line + area gradient fill
- Responsive
- Tooltip shows value + time

2. **TimeRangeSelector** (`components/charts/TimeRangeSelector.tsx`):
- Buttons: "5m", "1h", "24h"
- Active state styling
- Mobile: switches to dropdown

3. **SparkLine** (`components/charts/SparkLine.tsx`):
- Mini chart for cards
- 24hr mini trend

4. **Toast** (`components/notifications/Toast.tsx`):
```typescript
interface ToastProps {
  message: string
  type: 'success' | 'error' | 'warning' | 'critical'
  autoDismiss?: boolean
  onDismiss: () => void
}
```
- Slide in from top-right
- Sound on critical alerts
- Auto-dismiss after 5s

5. **ToastContainer** (`components/notifications/ToastContainer.tsx`):
- Manages toast stack

6. **SoundSettings** (`components/notifications/SoundSettings.tsx`):
- Toggle for sounds
- Volume slider 0-100%
- Test button

7. **ConnectionBanner** (`components/medical/ConnectionBanner.tsx`):
- "⚠️ Connection lost. Retrying..."
- Appears at top when Socket.IO disconnects
- Dismiss when reconnected

8. **Skeleton loaders**, **EmptyState** ("No Data Found")

**Verification**: 
- Create `/app/components-demo/page.tsx`
- Display all components in various states
- Check responsiveness
- Verify accessibility (keyboard nav, focus states)

---

### **PHASE 3: Authentication & Role-Based Routing (Week 2)**

**Goal**: Login page, route protection, role-based layouts

**Tasks**:

1. **Create Auth Store** (`lib/stores/authStore.ts`):
```typescript
interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}
```

2. **Build Login Page** (`app/(auth)/login/page.tsx`):
- Reuse seproject-auth.html design (white card, gradient bg)
- Email + password inputs
- "Remember me" checkbox
- "Forgot password?" link
- Google sign-in button (mockup)
- Form validation

3. **Create Auth Middleware** (`middleware.ts`):
```typescript
export function middleware(request: NextRequest) {
  const token = request.cookies.get('auth-token')
  if (!token && !request.nextUrl.pathname.startsWith('/login')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
}
```

4. **Create Role-Based Layouts**:
- `app/(doctor)/layout.tsx` - Doctor sidebar with links: Dashboard, Patients, Reports, Settings
- `app/(patient)/layout.tsx` - Patient sidebar with links: Dashboard, My Health, Settings
- `app/(admin)/layout.tsx` - Admin sidebar with links: Dashboard, Users, Assignments, Devices, Settings, Audit Logs

5. **Mock Auth API** (`lib/api/mock/mockApi.ts`):
```typescript
export const mockLogin = async (email: string, password: string) => {
  // doctor@test.com → role: doctor
  // patient@test.com → role: patient
  // admin@test.com → role: admin
  return { user: {...}, token: 'mock-jwt-token', role: 'doctor' }
}
```

**Verification**:
- Login as doctor → redirects to doctor dashboard
- Login as patient → redirects to patient dashboard
- Login as admin → redirects to admin dashboard
- Logout → redirects to login
- Try accessing `/doctor/dashboard` without login → redirects to login

---

### **PHASE 4: Doctor Interface (Week 2-3)**

**Goal**: Build all doctor-facing pages

#### **4.1 Doctor Dashboard** (`app/(doctor)/dashboard/page.tsx`)

**Layout**:
```
┌─────────────────────────────────────────┐
│ Summary Cards (4-col grid)              │
│ [Total Patients] [Critical] [Active] [Avg]
├─────────────────────────────────────────┤
│ Critical Patients Preview (risk-sorted) │
│ [Show More] → links to patient list     │
├─────────────────────────────────────────┤
│ Recent Alerts Feed                       │
└─────────────────────────────────────────┘
```

**Data from Mock**:
- Summary: total patients, critical count, warning count, normal count
- Critical patients: top 5 sorted by risk
- Alerts: last 10 alerts

**Real-time**: Summary numbers update via Socket.IO

#### **4.2 Patient List Page** (`app/(doctor)/patients/page.tsx`)

**Layout**:
```
┌─────────────────────────────────────────┐
│ Search   [________]  [Filters ▼]  [Sort]│
├─────────────────────────────────────────┤
│ Table                                    │
│ Name | ID | Status | Last Updated | View│
│ ...                                      │
└─────────────────────────────────────────┘
```

**Features**:
- Search by name or ID
- Filter by status (All, Critical, Warning, Normal)
- Sort by: Risk (default), Name, Last Updated
- Click row → navigate to patient overview
- Pagination (10/20/50 per page)

**Mobile**: Switch to card view

#### **4.3 Patient Overview Page** (`app/(doctor)/patients/[id]/page.tsx`)

**Layout**:
```
┌─────────────────────────────────────────┐
│ Patient Header                           │
│ [Avatar] Name, ID, Condition, Status    │
├─────────────────────────────────────────┤
│ Vitals Grid (4 cards)                   │
│ [HR] [SpO2] [Temp] [Activity]          │
├─────────────────────────────────────────┤
│ 24hr Mini Charts (sparklines)           │
├─────────────────────────────────────────┤
│ Device Status Cards                      │
│ Recent Alerts Timeline                   │
├─────────────────────────────────────────┤
│ [View Detailed Monitoring] [Generate Report]
└─────────────────────────────────────────┘
```

**Real-time**: Vitals update every 2 seconds from mock Socket.IO

#### **4.4 Patient Detailed Monitoring** (`app/(doctor)/patients/[id]/monitoring/page.tsx`)

**Layout**:
```
┌─────────────────────────────────────────┐
│ Time Range: [5m] [1h] [24h]             │
├─────────────────────────────────────────┤
│ Heart Rate Chart (line + area fill)    │
├─────────────────────────────────────────┤
│ Oxygen Level Chart                      │
├─────────────────────────────────────────┤
│ Temperature Chart                        │
├─────────────────────────────────────────┤
│ Device Status Panel                      │
│ [Export Data]                            │
└─────────────────────────────────────────┘
```

**Features**:
- 3 charts (Heart Rate, SpO2, Temperature)
- Time selector updates all charts
- Charts show last N data points based on selection
- Export button → triggers PDF generation

#### **4.5 Patient History Page** (`app/(doctor)/patients/[id]/history/page.tsx`)

**Layout**:
```
┌─────────────────────────────────────────┐
│ Date Range: [From ___] [To ___]        │
├─────────────────────────────────────────┤
│ Historical Trends (charts)              │
├─────────────────────────────────────────┤
│ Alerts Timeline                          │
│ • [CRITICAL] HR spike at 2pm            │
│ • [WARNING] Low SpO2 at 10am            │
├─────────────────────────────────────────┤
│ Reports List                             │
│ | Date | Type | Download |              │
├─────────────────────────────────────────┤
│ Device Change Log                        │
│ | Date | Device | Action |              │
└─────────────────────────────────────────┘
```

**Verification**:
- Navigate: Dashboard → Patient List → Search → Overview → Monitoring → History
- Change time range, verify charts update
- Test offline mode: disconnect mock Socket.IO → see connection banner → vitals gray out
- Mobile: verify hamburger menu works

---

### **PHASE 5: Patient Interface (Week 3)**

**Goal**: Build patient-facing pages

#### **5.1 Patient Dashboard** (`app/(patient)/dashboard/page.tsx`)

**Layout**:
```
┌─────────────────────────────────────────┐
│ My Health Summary                        │
│ Current Vitals (VitalsGrid)             │
├─────────────────────────────────────────┤
│ Assigned Devices Status                 │
├─────────────────────────────────────────┤
│ Today's Summary                          │
│ • Activity Level: Moderate              │
│ • Heart Rate Avg: 78 bpm                │
└─────────────────────────────────────────┘
```

**Data**: Filtered to current patient only (from auth context)

#### **5.2 My Health Page** (`app/(patient)/my-health/page.tsx`)

**Layout**: Same as doctor's patient history page but for own data

#### **5.3 Patient Settings** (`app/(patient)/settings/page.tsx`)

**Layout**:
```
┌─────────────────────────────────────────┐
│ Personal Information                     │
│ Name: [John Doe____]                    │
│ Email: [john@___]                       │
│ Contact: [+123___]                      │
│ [Save Changes]                           │
├─────────────────────────────────────────┤
│ Notification Preferences                 │
│ ☑ Sound Alerts  [🔊 slider 75%] [Test] │
│ ☑ Email Notifications                   │
├─────────────────────────────────────────┤
│ Appearance                               │
│ Theme: [Light] [Dark]                   │
└─────────────────────────────────────────┘
```

**Verification**:
- Login as patient → see only own data
- Try accessing another patient's page → blocked
- Test sound settings → volume changes, test button plays sound

---

### **PHASE 6: Admin Interface (Week 3-4)**

**Goal**: Build admin panel with full system management

#### **6.1 Admin Dashboard** (`app/(admin)/dashboard/page.tsx`)

**Layout**:
```
┌─────────────────────────────────────────┐
│ System Overview Cards                    │
│ [Total Users] [Devices] [Alerts] [Uptime]
├─────────────────────────────────────────┤
│ Charts: User Activity, Device Health    │
└─────────────────────────────────────────┘
```

#### **6.2 User Management** (`app/(admin)/users/page.tsx`)

**Tabs**: Doctors | Patients

**Layout**:
```
┌─────────────────────────────────────────┐
│ [+ Create New]  [Search___] [Filters]   │
├─────────────────────────────────────────┤
│ Table                                    │
│ Name | Email | Role | Created | Actions │
│ ...  | ...   | ...  | ...     | [✎][🗑] │
└─────────────────────────────────────────┘
```

**Features**:
- Create user modal (form with role selection)
- Edit user (inline or modal)
- Delete user (confirmation modal)
- Search, filter, sort

#### **6.3 Patient-Doctor Assignments** (`app/(admin)/assignments/page.tsx`)

**Layout**:
```
┌─────────────────────────────────────────┐
│ Unassigned Patients                      │
│ [Patient A] [Patient B]                  │
├─────────────────────────────────────────┤
│ Doctor Cards                             │
│ ┌──────────────┐  ┌──────────────┐     │
│ │ Dr. Smith    │  │ Dr. Jones    │     │
│ │ Cardiology   │  │ Neurology    │     │
│ │              │  │              │     │
│ │ [Patient X]  │  │ [Patient Y]  │     │
│ │ [Assign +]   │  │ [Assign +]   │     │
│ └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────┘
```

**Features**:
- Click "Assign +" → modal to select patient
- Drag-drop patient between doctors (optional, can use modal instead)
- Reassign button on each patient card

#### **6.4 Device Management** (`app/(admin)/devices/page.tsx`)

**Layout**:
```
┌─────────────────────────────────────────┐
│ [+ Register New Device]  [Search___]    │
├─────────────────────────────────────────┤
│ Table                                    │
│ID|Type|Status|Patient|Battery|Actions   │
│...|HR Monitor|🟢|John Doe|85%|[⚙][🗑]  │
└─────────────────────────────────────────┘
```

**Features**:
- Register device modal (ID, type selection)
- Assign to patient (dropdown)
- Unassign (button)
- View health metrics (battery%, signal strength)
- Filter by status (online/offline), type

#### **6.5 System Settings** (`app/(admin)/settings/page.tsx`)

**Layout**:
```
┌─────────────────────────────────────────┐
│ Alert Thresholds                         │
│ Heart Rate:                              │
│   Critical: > [120] bpm                  │
│   Warning: > [100] bpm                   │
│ SpO2:                                    │
│   Critical: < [90] %                     │
│   Warning: < [94] %                      │
│ [Save Changes]                           │
├─────────────────────────────────────────┤
│ System Preferences                       │
│ Default timezone: [UTC]                  │
│ Data retention: [90] days                │
└─────────────────────────────────────────┘
```

#### **6.6 Audit Logs** (`app/(admin)/audit-logs/page.tsx`)

**Layout**:
```
┌─────────────────────────────────────────┐
│ Filter: [From __][To __][User __][Action▼]
├─────────────────────────────────────────┤
│ Table                                    │
│ Time | User | Action | Details          │
│ 2pm  | Admin| Delete User | John Doe    │
│ 1pm  | Dr.S | View Patient | Patient X  │
│ [Export Logs]                            │
└─────────────────────────────────────────┘
```

**Verification**:
- Create doctor → verify appears in users table
- Assign patient → verify shows in assignments
- Register device → verify in device table
- Change threshold → verify saves
- All CRUD operations work

---

### **PHASE 7: Reports & PDF Export (Week 4)**

**Goal**: Generate downloadable PDF reports

**Tasks**:

1. **Create Report Generator** (`lib/utils/reportGenerator.ts`):
```typescript
import { Document, Page, View, Text, Image } from '@react-pdf/renderer'

export const generatePatientReport = async (patient, vitals, dateRange) => {
  // Convert charts to images
  // Format data
  // Return PDF blob
}
```

2. **PDF Template** (`components/reports/PDFTemplate.tsx`):
```
┌─────────────────────────────────────────┐
│ HEALTH MONITORING REPORT                 │
│ Patient: John Doe (ID: P001)            │
│ Period: Jan 1 - Jan 7, 2026             │
├─────────────────────────────────────────┤
│ VITALS SUMMARY                           │
│ Heart Rate: Avg 78, Min 62, Max 112     │
│ SpO2: Avg 96%, Min 92%, Max 99%         │
│ ...                                      │
├─────────────────────────────────────────┤
│ [CHART IMAGES]                           │
├─────────────────────────────────────────┤
│ ALERTS & ANOMALIES                       │
│ • Jan 3, 2pm - Critical HR spike        │
│ ...                                      │
├─────────────────────────────────────────┤
│ Generated: Jan 8, 2026 3:45pm           │
└─────────────────────────────────────────┘
```

3. **Reports Page** (`app/(doctor)/reports/page.tsx`):
```
┌─────────────────────────────────────────┐
│ Generate New Report                      │
│ Patient: [Select ▼]                     │
│ Date Range: [From __] [To __]           │
│ Include:                                 │
│ ☑ Heart Rate  ☑ SpO2  ☑ Temperature    │
│ ☑ Alerts  ☑ Charts                      │
│ [Preview] [Download PDF]                 │
├─────────────────────────────────────────┤
│ Recent Reports                           │
│ | Date | Patient | Download |           │
└─────────────────────────────────────────┘
```

**Verification**:
- Select patient, date range, click Download
- PDF opens/downloads
- Check PDF contains correct data
- Charts render as images
- Test on mobile (PDF should download, not preview)

---

### **PHASE 8: Real-Time Integration (Week 4-5)**

**Goal**: Connect Socket.IO, enable live updates

**Tasks**:

1. **Create Socket.IO Client** (`lib/socketio/client.ts`):
```typescript
import { io } from 'socket.io-client'

export const socket = io(process.env.NEXT_PUBLIC_SOCKETIO_URL || 'http://localhost:3001', {
  autoConnect: false,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 10
})

export const connectSocket = (token: string) => {
  socket.auth = { token }
  socket.connect()
}
```

2. **Create Message Handlers** (`lib/socketio/handlers.ts`):
```typescript
import { useVitalStore } from '@/lib/stores/vitalStore'
import { useAlertStore } from '@/lib/stores/alertStore'

export const setupSocketHandlers = () => {
  socket.on('vital-update', (data) => {
    // data matches D1 format: { pulse_rate, spo2, temperature, timestamp, motion_data }
    useVitalStore.getState().updateVital(data)
  })
  
  socket.on('alert', (alert) => {
    useAlertStore.getState().addAlert(alert)
    if (alert.severity === 'critical') playAlertSound()
  })
  
  socket.on('device-status', (status) => {
    useDeviceStore.getState().updateDeviceStatus(status)
  })
}
```

3. **Update Vital Store** (`lib/stores/vitalStore.ts`):
```typescript
interface VitalStore {
  vitals: Record<string, VitalReading> // patientId → latest reading
  history: Record<string, VitalReading[]> // patientId → array
  updateVital: (data: D1VitalData) => void
}

export const useVitalStore = create<VitalStore>((set) => ({
  vitals: {},
  history: {},
  updateVital: (data) => set((state) => ({
    vitals: { ...state.vitals, [data.patientId]: data },
    history: {
      ...state.history,
      [data.patientId]: [...(state.history[data.patientId] || []), data].slice(-100)
    }
  }))
}))
```

4. **Create Reconnection Logic**:
```typescript
socket.on('disconnect', () => {
  // Show ConnectionBanner
  // Start polling fallback after 10 seconds
  setTimeout(() => {
    if (!socket.connected) startPollingFallback()
  }, 10000)
})

socket.on('connect', () => {
  // Hide ConnectionBanner
  // Stop polling fallback
  stopPollingFallback()
})
```

5. **Update Components for Real-Time**:
- `VitalCard`: Subscribe to vital store, re-render on updates
- `Dashboard`: Subscribe to patient counts
- `Monitoring Page`: Subscribe to vital history for charts

6. **Create Mock Socket.IO Server** (`lib/api/mock/mockSocketIO.ts`):
```typescript
// Simulates Socket.IO server
// Emits vital-update every 2 seconds
// Emits random alerts
export const startMockSocketIO = () => {
  setInterval(() => {
    const vitalUpdate = generateVitalReading()
    socket.emit('vital-update', vitalUpdate)
  }, 2000)
}
```

**Verification**:
- Open patient monitoring page
- Mock Socket.IO emits updates every 2 seconds
- Vitals update without page refresh
- Disconnect mock Socket.IO → connection banner appears, vitals gray out
- Reconnect → banner disappears, vitals live again
- Critical alert → sound plays (if enabled in settings)

---

### **PHASE 9: Responsive Design & Mobile (Week 5)**

**Goal**: Make everything work on mobile/tablet

**Tasks**:

1. **Test All Pages at Breakpoints**:
- 320px (mobile small)
- 375px (mobile medium)
- 768px (tablet)
- 1024px (desktop)
- 1440px (large desktop)

2. **Fix Sidebar Navigation**:
```typescript
// Desktop (>1024px): Sidebar always visible, collapsible
// Tablet (768-1024px): Sidebar collapsible, starts collapsed
// Mobile (<768px): Sidebar hidden, hamburger menu shows

const [sidebarOpen, setSidebarOpen] = useState(false)

// Mobile: clicking hamburger opens overlay sidebar
// Clicking outside closes it
// Smooth slide-in animation from left
```

3. **Fix Tables for Mobile**:
```typescript
// Option A: Horizontal scroll with sticky first column
// Option B: Card layout
{isMobile ? (
  <div className="space-y-4">
    {patients.map(p => <PatientCard key={p.id} {...p} />)}
  </div>
) : (
  <Table data={patients} />
)}
```

4. **Fix Charts for Mobile**:
- Reduce height on mobile
- Time range selector: buttons → dropdown
- Single chart per screen (stack vertically)

5. **Fix Forms for Mobile**:
- Full-width inputs
- Larger touch targets (min 44px)
- Floating labels

6. **Test Touch Interactions**:
- Dropdowns work on tap
- Modals close on tap outside
- Sliders work with touch
- No hover-only features

**Verification**:
- Test on real iPhone, Android phone, iPad
- Rotate device → layout adjusts
- Hamburger menu works smoothly
- All buttons are tappable
- No horizontal scroll (except tables)

---

### **PHASE 10: Polish (Dark Mode, Accessibility, Performance) (Week 5-6)**

**Goal**: Final polish for production quality

**Tasks**:

1. **Implement Dark Mode**:
```typescript
// tailwind.config.ts - add dark mode variants
// Create dark color palette
colors: {
  dark: {
    bg: '#0F1117',
    surface: '#161B27',
    text: '#E8ECF4'
  }
}

// Toggle implementation
const { theme, toggleTheme } = useThemeStore()
document.documentElement.classList.toggle('dark', theme === 'dark')
```

2. **Add Keyboard Navigation**:
- Tab through all interactive elements
- Enter/Space activate buttons
- ESC closes modals
- Arrow keys in dropdowns

3. **Add ARIA Labels**:
```tsx
<button aria-label="Toggle dark mode">
  <SunIcon />
</button>

<div role="status" aria-live="polite">
  {vitals.heart_rate} bpm
</div>
```

4. **Improve Performance**:
```typescript
// Memoize expensive components
const Chart = memo(LineChart)

// Lazy load pages
const AdminDashboard = lazy(() => import('./admin/dashboard'))

// Debounce search inputs
const debouncedSearch = useDebounce(searchTerm, 300)

// Virtualize long lists
import { useVirtualizer } from '@tanstack/react-virtual'
```

5. **Add Loading States**:
- Skeleton loaders for initial page load
- Spinner for button actions
- Progress bar for file uploads

6. **Error Boundaries**:
```typescript
// Page-level error boundary
class ErrorBoundary extends Component {
  render() {
    if (this.state.hasError) {
      return <ErrorFallback />
    }
    return this.props.children
  }
}
```

**Verification**:
- Toggle dark mode → all pages look good
- Run Lighthouse audit → 95+ score
- Test with keyboard only → can navigate entire app
- Test with screen reader
- Check color contrast (WCAG AA)

---

### **PHASE 11: Testing & Bug Fixes (Week 6)**

**Goal**: Comprehensive testing

**Tasks**:

1. **Unit Tests** (Vitest):
```typescript
// lib/utils/__tests__/formatters.test.ts
describe('formatVital', () => {
  it('formats temperature correctly', () => {
    expect(formatVital(36.7, 'temperature')).toBe('36.7°C')
  })
})
```

2. **Component Tests** (React Testing Library):
```typescript
// components/ui/__tests__/Button.test.tsx
describe('Button', () => {
  it('renders with correct variant', () => {
    render(<Button variant="primary">Click</Button>)
    expect(screen.getByText('Click')).toHaveClass('bg-navy')
  })
})
```

3. **Integration Tests**:
- Login flow: Enter credentials → redirects to dashboard
- Patient flow: Dashboard → Patient List → Patient Detail
- Real-time flow: Vital updates → UI updates

4. **Cross-Browser Testing**:
- Chrome ✓
- Firefox ✓
- Safari ✓
- Edge ✓

5. **Bug Hunting**:
- Test all edge cases
- Empty states
- Error states
- Very long text
- Missing data

**Verification**:
- `npm run test` → all tests pass
- >80% code coverage
- No console errors
- No accessibility violations

---

### **PHASE 12: Documentation & Handoff (Week 6-7)**

**Goal**: Document everything for team and future integration

**Tasks**:

1. **Component Documentation** (`docs/components.md`):
```markdown
## Button

### Usage
```tsx
<Button variant="primary" onClick={handleClick}>
  Click Me
</Button>
```

### Props
- `variant`: 'primary' | 'secondary' | 'ghost' | 'danger'
- `size`: 'sm' | 'md' | 'lg'
- `disabled`: boolean
- `loading`: boolean
```

2. **API Integration Guide** (`docs/api-integration.md`):
```markdown
## Expected API Endpoints

### GET /api/patients
Returns list of patients for current doctor

**Request**: Headers: { Authorization: Bearer <token> }
**Response**: 
{
  patients: [
    { id, name, status, assignedDoctor, vitals: {...} }
  ]
}

### Socket.IO Events

**vital-update**: Emitted every 1-2 seconds
Data format (matches D1):
{
  patientId: string,
  timestamp: number,
  pulse_rate: number,
  spo2: number,
  temperature: number,
  motion_data: {...}
}
```

3. **Deployment Guide** (`docs/deployment.md`):
```markdown
## Build
```bash
npm run build
```

## Environment Variables
```
NEXT_PUBLIC_API_URL=https://api.healthcare.com
NEXT_PUBLIC_SOCKETIO_URL=wss://realtime.healthcare.com
```

## Deploy
Upload .next folder to server
```

4. **User Manual** (`docs/user-guide.md`):
- How to login
- How to monitor patients
- How to generate reports
- How to configure settings

5. **Update SRS** - Add to project report

**Verification**:
- Another developer can clone repo and run it using docs
- All API contracts documented
- Component usage clear

---

## 🎯 **QUICK PHASE SUMMARY**

| Phase | Duration | Key Output | Who Works |
|-------|----------|------------|-----------|
| 1 | 3-4 days | Setup complete, folder structure | All |
| 2 | 7-10 days | 30+ components | 3 pairs |
| 3 | 3-4 days | Login + routing | 1-2 pairs |
| 4 | 7-10 days | Doctor UI (5 pages) | 2 pairs |
| 5 | 3-4 days | Patient UI (3 pages) | 1 pair |
| 6 | 7-10 days | Admin UI (6 features) | 2 pairs |
| 7 | 3-4 days | PDF reports | 1 pair |
| 8 | 5-7 days | Socket.IO live updates | 1-2 pairs |
| 9 | 3-5 days | Mobile responsive | All test |
| 10 | 5-7 days | Dark mode + a11y | All |
| 11 | 5-7 days | Testing | All |
| 12 | 3-5 days | Documentation | All |

**Total: 6-7 weeks**

---

**This is your complete implementation roadmap.** Each phase has specific deliverables and verification steps. Start with Phase 1 tomorrow! 

Need help with any specific phase? Want me to generate starter code for Phase 1 or 2?4. **User Manual** (`docs/user-guide.md`):
- How to login
- How to monitor patients
- How to generate reports
- How to configure settings

5. **Update SRS** - Add to project report

**Verification**:
- Another developer can clone repo and run it using docs
- All API contracts documented
- Component usage clear

---

## 🎯 **QUICK PHASE SUMMARY**

| Phase | Duration | Key Output | Who Works |
|-------|----------|------------|-----------|
| 1 | 3-4 days | Setup complete, folder structure | All |
| 2 | 7-10 days | 30+ components | 3 pairs |
| 3 | 3-4 days | Login + routing | 1-2 pairs |
| 4 | 7-10 days | Doctor UI (5 pages) | 2 pairs |
| 5 | 3-4 days | Patient UI (3 pages) | 1 pair |
| 6 | 7-10 days | Admin UI (6 features) | 2 pairs |
| 7 | 3-4 days | PDF reports | 1 pair |
| 8 | 5-7 days | Socket.IO live updates | 1-2 pairs |
| 9 | 3-5 days | Mobile responsive | All test |
| 10 | 5-7 days | Dark mode + a11y | All |
| 11 | 5-7 days | Testing | All |
| 12 | 3-5 days | Documentation | All |

**Total: 6-7 weeks**

---

**This is your complete implementation roadmap.** Each phase has specific deliverables and verification steps. Start with Phase 1 tomorrow! 

Need help with any specific phase? Want me to generate starter code for Phase 1 or 2?