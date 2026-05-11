# Frontend API Integration Guide

This guide explains how the frontend connects to the backend APIs and how to work with the API layer.

## Overview

The frontend uses a modular API architecture with:
- **HTTP wrapper** (`lib/api/backend/http.ts`) - Centralized fetch with retry logic, logging, and error handling
- **API modules** (`lib/api/backend/*.ts`) - Domain-specific API clients (patients, vitals, alerts, etc.)
- **Unified client** (`lib/api/client.ts`) - Exports all API methods for easy consumption
- **Zustand stores** (`lib/stores/*.ts`) - State management for data and UI state

## Environment Setup

### Development Environment

Create a `.env.local` file (copy from `.env.local.example`):

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_SOCKETIO_URL=http://localhost:4000
NEXT_PUBLIC_KEYCLOAK_URL=http://localhost:8080
NEXT_PUBLIC_KEYCLOAK_REALM=medipulse
NEXT_PUBLIC_KEYCLOAK_CLIENT_ID=medipulse-web
NEXT_PUBLIC_KEYCLOAK_REDIRECT_URI=http://localhost:3000/callback
NODE_ENV=development
DEBUG_API_CALLS=true
```

### Production Environment

```env
NEXT_PUBLIC_API_URL=https://api.medipulse.life
NEXT_PUBLIC_SOCKETIO_URL=https://api.medipulse.life
NEXT_PUBLIC_KEYCLOAK_URL=https://auth.medipulse.life
NEXT_PUBLIC_KEYCLOAK_REALM=medipulse
NEXT_PUBLIC_KEYCLOAK_CLIENT_ID=medipulse-web
NEXT_PUBLIC_KEYCLOAK_REDIRECT_URI=https://medipulse.life/callback
NODE_ENV=production
DEBUG_API_CALLS=false
```

## HTTP Wrapper Features

The enhanced HTTP wrapper provides:

### 1. Automatic Retry Logic
- Retries failed requests up to 2 times
- Waits 1 second between retries
- Retries on network errors and 5xx server errors
- Does NOT retry on 4xx client errors (except network errors)

```typescript
// Example: Automatic retry on network failure
const data = await apiFetch<Patient[]>('/patients');
// If network fails, automatically retries up to 2 times
```

### 2. Request Timeout
- 30-second timeout on all requests
- Handles timeout as a separate error type
- Prevents hung requests from blocking the UI

### 3. Request/Response Logging
- Logs all API calls in development mode
- Shows method, URL, and timing
- Logged to browser console with `[API]` prefix

```
[API] GET /api/v1/patients
[API] ✓ GET /api/v1/patients 200 {...data}
```

### 4. Better Error Handling
- Separate error types for network vs API errors
- Includes HTTP status codes and messages
- Attempts to parse error message from response body
- Distinguishes 404 "Not Found" for special handling

## API Modules

### Patients API

```typescript
import { getPatients, getPatient, createPatient, updatePatient, deletePatient } from '@/lib/api/backend/patientsApi';

// Get all patients (optionally filtered by doctor)
const allPatients = await getPatients();
const doctorPatients = await getPatients('doctor-123');

// Get single patient
const patient = await getPatient('patient-456');

// Create patient
const newPatient = await createPatient({
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
});

// Update patient
const updated = await updatePatient('patient-456', {
  firstName: 'Jane',
});

// Delete patient
await deletePatient('patient-456');
```

### Vitals API

```typescript
import { getLatestVital, getVitalHistory, getVitalsForPatient } from '@/lib/api/backend/vitalsApi';

// Get latest reading for a device
const latestVital = await getLatestVital('device-789');

// Get 1-hour history
const history = await getVitalHistory('device-789', '-1h', 300);

// Get patient's vital history (resolves active device)
const patientVitals = await getVitalsForPatient('patient-456', 50);
```

### Alerts API

```typescript
import { getAlerts, acknowledgeAlert, getUnacknowledgedCount } from '@/lib/api/backend/alertsApi';

// Get alerts for a patient
const alerts = await getAlerts('patient-456');

// Get alerts for a doctor's patients
const doctorAlerts = await getAlerts(undefined, 'doctor-123');

// Acknowledge an alert
await acknowledgeAlert('alert-789');

// Get unacknowledged count
const count = await getUnacknowledgedCount('patient-456');
```

### Devices API

```typescript
import { getDevices, getDevice, updateDevice, registerDevice, assignDevice } from '@/lib/api/backend/devicesApi';

// Get all devices
const devices = await getDevices();

// Get specific device
const device = await getDevice('device-789');

// Update device
const updated = await updateDevice('device-789', {
  label: 'Bedroom Monitor',
  batteryLevel: 85,
});

// Register new device
const registered = await registerDevice('BP_MONITOR', 'patient-456');

// Assign device to patient
const assigned = await assignDevice('device-789', 'patient-456');
```

### Doctors API

```typescript
import { getDoctors, getDoctor, getDoctorPatients } from '@/lib/api/backend/doctorsApi';

// Get all doctors
const doctors = await getDoctors();

// Get specific doctor
const doctor = await getDoctor('doctor-123');

// Get patients for a doctor
const patients = await getDoctorPatients('doctor-123');
```

### Admin API

```typescript
import { getAdminDashboardMetrics, getSystemHealth, getAuditLogs } from '@/lib/api/backend/adminApi';

// Get dashboard metrics
const metrics = await getAdminDashboardMetrics();
// Returns: { totalUsers, totalDoctors, totalPatients, totalDevices, activeAlerts, alertTrends, recentPatients }

// Get system health
const health = await getSystemHealth();
// Returns: { status, uptime, services }

// Get audit logs
const logs = await getAuditLogs(100);
```

## Using the Unified Client

The unified client exports all API methods:

```typescript
import { apiClient } from '@/lib/api/client';

// All API methods available on apiClient
await apiClient.getPatients();
await apiClient.getVitalHistory('device-123');
await apiClient.acknowledgeAlert('alert-456');
```

## Working with Zustand Stores

### Patient Store

```typescript
import { usePatientStore } from '@/lib/stores/patientStore';

export function PatientList() {
  const { patients, isLoading, error, fetchPatients } = usePatientStore();

  useEffect(() => {
    fetchPatients('doctor-123'); // Fetch with optional filter
  }, []);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <ul>
      {patients.map(p => (
        <li key={p.id}>{p.firstName} {p.lastName}</li>
      ))}
    </ul>
  );
}
```

### Device Store

```typescript
import { useDeviceStore } from '@/lib/stores/deviceStore';

export function DeviceStatus() {
  const { devices, getById } = useDeviceStore();

  const device = getById('device-789');
  return <div>{device?.label}: {device?.connectionStatus}</div>;
}
```

### Alert Store

```typescript
import { useAlertStore } from '@/lib/stores/alertStore';

export function AlertNotifications() {
  const { alerts, unacknowledgedCount, acknowledge } = useAlertStore();

  return (
    <div>
      <p>Unacknowledged: {unacknowledgedCount}</p>
      {alerts.map(alert => (
        <div key={alert.id}>
          {alert.message}
          <button onClick={() => acknowledge(alert.id)}>
            Acknowledge
          </button>
        </div>
      ))}
    </div>
  );
}
```

## Real-time Updates with Socket.IO

The frontend uses Socket.IO for real-time updates:

```typescript
// Socket.IO provider handles connection automatically
// Events received:
// - vital-update: New vital reading
// - alert: New alert
// - device-status: Device status change

// In stores, subscribe to updates:
useVitalStore.subscribe(
  (state) => state.vitals,
  (vitals) => console.log('Vitals updated:', vitals)
);
```

## Error Handling Patterns

### Basic Error Handling

```typescript
try {
  const patients = await getPatients();
  setPatients(patients);
} catch (error) {
  console.error('Failed to load patients:', error);
  // Show user-friendly error message
  toast.error('Failed to load patients. Please try again.');
}
```

### Handling 404 Errors

```typescript
// API modules return null for 404s
const patient = await getPatient('unknown-id');
if (!patient) {
  console.warn('Patient not found');
  // Handle gracefully
}
```

### Handling API Errors

```typescript
import type { ApiError } from '@/lib/api/backend/http';

try {
  await updatePatient('patient-456', data);
} catch (error) {
  const err = error as ApiError;
  if (err.status === 409) {
    // Conflict - retry
  } else if (err.status === 403) {
    // Forbidden - redirect to login
  } else {
    // Unknown error
    toast.error(err.message);
  }
}
```

## Development Tips

### Enable API Logging

Set `DEBUG_API_CALLS=true` in `.env.local` to see all API calls in browser console:

```
[API] GET /api/v1/patients
[API] ✓ GET /api/v1/patients 200 {patients: Array(5)}
```

### Common Issues

#### 404 Not Found
- Check that the backend endpoint exists
- Verify the API path is correct
- Check that the ID parameter is valid

#### Network Timeout
- Default timeout is 30 seconds
- Check backend server is running
- Check NEXT_PUBLIC_API_URL is correct

#### 401 Unauthorized
- User token has expired
- Check authentication flow
- Clear browser storage and login again

#### CORS Error
- Backend must allow frontend origin
- Check CORS headers in backend
- Verify credentials: 'include' is set (it is by default)

## Best Practices

1. **Always handle errors** - Show meaningful messages to users
2. **Use stores for state** - Don't manage API state in components
3. **Retry on failure** - HTTP wrapper handles this, but test manually
4. **Log in development** - Enable `DEBUG_API_CALLS` to debug issues
5. **Validate environment** - Ensure `.env.local` is configured correctly
6. **Use TypeScript** - All API functions are fully typed
7. **Batch requests** - Use store selectors to avoid unnecessary renders

## Troubleshooting

### API calls fail in production
- Check `NEXT_PUBLIC_API_URL` is set to production API
- Verify backend is running and accessible
- Check firewall/CORS settings
- Look for HTTPS/HTTP mismatch

### Socket.IO not connecting
- Check `NEXT_PUBLIC_SOCKETIO_URL` is correct
- Verify backend Socket.IO server is running
- Check browser console for connection errors

### Data not updating in real-time
- Check Socket.IO connection in browser DevTools (Network tab)
- Verify backend is emitting events correctly
- Check that Socket.IO client version matches backend

### Build errors with types
- Run `npm run type-check` to verify types
- Check that all API responses match defined interfaces
- Update type definitions if backend API changes

## Next Steps

1. Implement backend API endpoints matching the documented spec
2. Test API calls using browser DevTools Network tab
3. Verify error handling with network throttling
4. Enable Socket.IO for real-time updates
5. Configure Keycloak authentication
