# D3 → D4 Integration Specification

## Overview

This document describes the **infrastructure, security, API gateway, authentication, and deployment contracts** that the D3 frontend (System Engineering & Interaction) expects from D4 (Platform, Security & Integration). D4 is responsible for CI/CD, API gateway, authentication/authorization, monitoring, and infrastructure provisioning.

---

## 1. Authentication & Authorization

### 1.1 Current Mock Auth Flow

D3 currently mocks authentication. Here's the flow D4 should replace with real Keycloak/OAuth:

```
1. User enters email + password on /login
2. POST /api/auth/login → returns { user, token }
3. Token stored in:
   - Zustand store (persist to localStorage key: "auth-storage")
   - Cookie: auth-token=<JWT> (path=/; max-age=86400; SameSite=Lax)
   - Cookie: auth-role=<role> (path=/; max-age=86400; SameSite=Lax)
4. All subsequent requests include: Authorization: Bearer <token>
5. Socket.IO connects with: socket.auth = { token }
6. Logout clears store + cookies
```

### 1.2 User Object (JWT Payload)

D3 expects to decode or receive this user object from the auth response:

```typescript
interface User {
  id: string;              // e.g. "D001", "P001", "A001"
  name: string;            // display name
  email: string;
  role: 'doctor' | 'patient' | 'admin';
  avatar?: string;         // URL to profile image
  specialization?: string; // doctors only (e.g. "Cardiology")
  condition?: string;      // patients only (e.g. "Cardiac Monitoring")
}
```

### 1.3 Auth API Endpoints D3 Uses

| Method | Endpoint | Request Body | Response | Description |
|--------|----------|-------------|----------|-------------|
| `POST` | `/api/auth/login` | `{ email: string, password: string }` | `{ user: User, token: string }` | Login |
| `POST` | `/api/auth/logout` | — | `{ success: boolean }` | Logout (invalidate token) |
| `POST` | `/api/auth/forgot-password` | `{ email: string }` | `{ success: boolean }` | Password reset request |

### 1.4 Mock Credentials (for Testing)

| Email | Password | Role | User ID |
|-------|----------|------|---------|
| `doctor@test.com` | `password` | doctor | D001 |
| `patient@test.com` | `password` | patient | P001 |
| `admin@test.com` | `password` | admin | A001 |

### 1.5 Cookie Requirements

D3 sets these cookies. D4's middleware/gateway should also validate them:

| Cookie | Value | Purpose |
|--------|-------|---------|
| `auth-token` | JWT string | Route protection in Next.js middleware |
| `auth-role` | `doctor` \| `patient` \| `admin` | Role-based route redirects |

Both cookies: `path=/; max-age=86400; SameSite=Lax`

### 1.6 Keycloak Integration Notes

If D4 uses Keycloak:
- D3 needs an **OpenID Connect** flow (Authorization Code or Implicit)
- JWT must include `role` claim (or D3 needs a `/api/auth/me` endpoint)
- Token refresh should be transparent (D3 stores and sends the access token)
- Redirect URLs: `http://localhost:3000/login` (dev), production URL TBD

---

## 2. Role-Based Access Control (RBAC)

### 2.1 Route Protection

D3 uses Next.js middleware to protect routes based on the `auth-role` cookie:

| Route Group | Allowed Roles | Redirect On Unauthorized |
|-------------|---------------|--------------------------|
| `/doctor/*` | `doctor` | `/login` |
| `/patient/*` | `patient` | `/login` |
| `/admin/*` | `admin` | `/login` |
| `/login` | unauthenticated | Redirect to role dashboard if already logged in |

### 2.2 Role → Dashboard Redirect Mapping

| Role | Dashboard URL |
|------|---------------|
| `doctor` | `/doctor/dashboard` |
| `patient` | `/patient/dashboard` |
| `admin` | `/admin/dashboard` |

### 2.3 API-Level Authorization

D4's API gateway should enforce:

| Endpoint Pattern | Allowed Roles |
|-----------------|---------------|
| `GET /api/patients` | `doctor`, `admin` |
| `GET /api/patients/:id` | `doctor` (own patients), `admin`, `patient` (own record only) |
| `GET /api/patients/:id/vitals/*` | `doctor` (own patients), `admin`, `patient` (own record) |
| `GET /api/alerts` | `doctor`, `admin` |
| `PATCH /api/alerts/:id/acknowledge` | `doctor`, `admin` |
| `GET /api/devices` | `admin` |
| `POST /api/devices` | `admin` |
| `DELETE /api/devices/:id` | `admin` |
| `GET /api/users` | `admin` |
| `POST /api/users` | `admin` |
| `PATCH /api/users/:id` | `admin` |
| `DELETE /api/users/:id` | `admin` |
| `GET /api/audit-logs` | `admin` |
| Socket.IO `vital-update` | `doctor` (subscribed patients), `patient` (own data) |
| Socket.IO `alert` | `doctor` (subscribed patients), `admin` |

---

## 3. API Gateway Configuration

### 3.1 Service Routing

D3 sends all API calls to a single base URL. D4's API gateway (Kong/Istio) should route to the correct backend service:

| Frontend URL | Backend Service | Description |
|-------------|----------------|-------------|
| `NEXT_PUBLIC_API_URL/api/auth/*` | Auth Service (Keycloak) | Authentication |
| `NEXT_PUBLIC_API_URL/api/patients/*` | D2 Data Service | Patient data & vitals |
| `NEXT_PUBLIC_API_URL/api/alerts/*` | D2 Data Service | Alert management |
| `NEXT_PUBLIC_API_URL/api/devices/*` | D2 Data Service / D1 Edge | Device management |
| `NEXT_PUBLIC_API_URL/api/users/*` | Auth Service / D2 | User CRUD (admin) |
| `NEXT_PUBLIC_API_URL/api/audit-logs` | Logging Service | Audit trail |
| `NEXT_PUBLIC_SOCKETIO_URL` | D2 Real-Time Service | Socket.IO WebSocket |

### 3.2 CORS Configuration

D3 frontend runs on:
- **Dev**: `http://localhost:3000`
- **Production**: TBD

API gateway must allow:
```
Access-Control-Allow-Origin: <frontend URL>
Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Allow-Credentials: true
```

### 3.3 WebSocket Upgrade

The API gateway must support **WebSocket upgrade** for Socket.IO connections:
- Protocol: `ws://` (dev) or `wss://` (production)
- Path: `/socket.io/` (default Socket.IO path)
- Must pass `auth.token` to backend for validation

---

## 4. Environment Variables

### 4.1 Variables D3 Needs

| Variable | Default (Dev) | Description | Set By |
|----------|---------------|-------------|--------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | REST API base URL | D4 |
| `NEXT_PUBLIC_SOCKETIO_URL` | `http://localhost:3001` | Socket.IO server URL | D4 |

### 4.2 Production Environment Variables

D4 should provide these for deployment:
```env
NEXT_PUBLIC_API_URL=https://api.healthcare-d.com
NEXT_PUBLIC_SOCKETIO_URL=wss://realtime.healthcare-d.com
```

---

## 5. Deployment Requirements

### 5.1 Build & Output

```bash
# Build command
npm run build

# Output
.next/          # Next.js build output (server + static)
public/         # Static assets (sounds, images)

# Start command
npm run start   # Starts Next.js production server on port 3000
```

### 5.2 Docker Support

D3 can be containerized. Expected Dockerfile structure:

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY .next .next
COPY public public
COPY next.config.ts .
EXPOSE 3000
ENV NODE_ENV=production
CMD ["npm", "start"]
```

### 5.3 Health Check Endpoint

D3 serves pages — a simple health check:
- `GET /` → returns 200 (login page or dashboard redirect)

If D4 needs a dedicated health endpoint, D3 can add `/api/health`.

### 5.4 Resource Requirements

| Resource | Minimum | Recommended |
|----------|---------|-------------|
| CPU | 0.5 vCPU | 1 vCPU |
| Memory | 512 MB | 1 GB |
| Disk | 500 MB | 1 GB |
| Port | 3000 | 3000 |

---

## 6. Monitoring & Observability

### 6.1 What D3 Can Provide

| Metric/Log | Type | Description |
|------------|------|-------------|
| HTTP response times | Metric | Next.js server response latency |
| Page render times | Metric | Client-side performance |
| Console errors | Log | JavaScript runtime errors |
| Auth failures | Log | Failed login attempts |
| Socket reconnections | Log | Socket.IO disconnect/reconnect events |

### 6.2 What D4 Should Monitor for D3

| Check | Expected | Alert On |
|-------|----------|----------|
| HTTP 200 on `/` | < 2s response | > 5s or non-200 |
| WebSocket connectivity | Connected | Persistent disconnects |
| Memory usage | < 512 MB | > 1 GB |
| Error rate | < 1% | > 5% |

### 6.3 Logging Format

If D4 needs structured logs, D3 can integrate with a logger. Current format:
```json
{
  "timestamp": "2026-04-12T10:30:00.000Z",
  "level": "error|warn|info",
  "message": "Description",
  "context": { "userId": "D001", "route": "/doctor/dashboard" }
}
```

---

## 7. Security Requirements

### 7.1 What D3 Currently Implements

| Security Feature | Status | Details |
|-----------------|--------|---------|
| JWT token storage | ✅ | localStorage (persisted Zustand) + httpOnly cookie preferred |
| Route protection | ✅ | Next.js middleware checks `auth-token` cookie |
| Role-based routing | ✅ | Redirects unauthorized roles |
| XSS prevention | ✅ | React's default escaping, no `dangerouslySetInnerHTML` |
| CSRF | ⚠️ | SameSite=Lax cookies; may need CSRF token for mutations |
| Input validation | ✅ | Email, password, phone validators in `lib/utils/validators.ts` |

### 7.2 What D4 Should Provide

| Security Feature | Description |
|-----------------|-------------|
| **TLS/HTTPS** | All traffic encrypted in production |
| **JWT validation** | Verify token signature on every API request |
| **Token expiry** | Short-lived access tokens (15–30 min) + refresh tokens |
| **Rate limiting** | Prevent brute-force login (e.g. 5 attempts/min) |
| **CORS policy** | Restrict to known frontend origins |
| **CSP headers** | Content-Security-Policy for XSS protection |
| **Audit logging** | Log all auth events, admin actions, data access |
| **Secret management** | Vault for API keys, DB credentials, JWT secrets |

### 7.3 Validation Functions Available in D3

```typescript
// lib/utils/validators.ts
isValidEmail(email: string): boolean      // RFC-style email check
isValidPassword(password: string): boolean // 8+ characters
isValidPhone(phone: string): boolean       // international format
isRequired(value: string | null | undefined): boolean  // non-empty check
```

---

## 8. Admin Operations (CRUD)

D3's admin interface performs these operations. D4 must ensure proper API gateway routing and authorization:

### 8.1 User Management

| Operation | Method | Endpoint | Body | Admin Only |
|-----------|--------|----------|------|------------|
| List users | `GET` | `/api/users` | — | ✅ |
| Create user | `POST` | `/api/users` | `{ name, email, role, password, specialization? }` | ✅ |
| Update user | `PATCH` | `/api/users/:id` | `{ name?, email?, role? }` | ✅ |
| Delete user | `DELETE` | `/api/users/:id` | — | ✅ |

### 8.2 Device Management

| Operation | Method | Endpoint | Body | Admin Only |
|-----------|--------|----------|------|------------|
| List devices | `GET` | `/api/devices` | — | ✅ |
| Register device | `POST` | `/api/devices` | `{ id, type, name }` | ✅ |
| Assign to patient | `PATCH` | `/api/devices/:id` | `{ assignedPatient: string }` | ✅ |
| Unassign | `PATCH` | `/api/devices/:id` | `{ assignedPatient: null }` | ✅ |
| Delete device | `DELETE` | `/api/devices/:id` | — | ✅ |

### 8.3 Patient-Doctor Assignment

| Operation | Method | Endpoint | Body | Admin Only |
|-----------|--------|----------|------|------------|
| List assignments | `GET` | `/api/assignments` | — | ✅ |
| Assign patient | `POST` | `/api/assignments` | `{ patientId, doctorId }` | ✅ |
| Reassign | `PATCH` | `/api/assignments/:id` | `{ doctorId }` | ✅ |
| Unassign | `DELETE` | `/api/assignments/:id` | — | ✅ |

### 8.4 System Settings

| Operation | Method | Endpoint | Body | Admin Only |
|-----------|--------|----------|------|------------|
| Get thresholds | `GET` | `/api/settings/thresholds` | — | ✅ |
| Update thresholds | `PATCH` | `/api/settings/thresholds` | `VITAL_THRESHOLDS` object | ✅ |
| Get system config | `GET` | `/api/settings` | — | ✅ |
| Update config | `PATCH` | `/api/settings` | `{ timezone, dataRetentionDays }` | ✅ |

### 8.5 Audit Logs

| Operation | Method | Endpoint | Query Params | Admin Only |
|-----------|--------|----------|-------------|------------|
| List logs | `GET` | `/api/audit-logs` | `from`, `to`, `user`, `action`, `page`, `limit` | ✅ |
| Export logs | `GET` | `/api/audit-logs/export` | `from`, `to`, `format=csv` | ✅ |

Audit log entry format:
```typescript
interface AuditLog {
  id: number;
  time: string;       // ISO 8601
  user: string;       // user name or ID
  action: string;     // e.g. "Create User", "Delete Device", "Login"
  detail: string;     // e.g. "Created doctor Dr. Smith"
  level: string;      // "info" | "warning" | "critical"
}
```

---

## 9. CI/CD Pipeline Requirements

### 9.1 Build Pipeline

```yaml
# Suggested GitHub Actions steps for D3
steps:
  - npm ci
  - npx tsc --noEmit          # Type checking
  - npm run test               # Vitest (103 tests)
  - npm run build              # Next.js production build
  - docker build -t d3-frontend .
  - docker push <registry>/d3-frontend:$TAG
```

### 9.2 Test Commands

| Command | Description | Expected Result |
|---------|-------------|-----------------|
| `npx tsc --noEmit` | TypeScript type check | 0 errors |
| `npm run test` | Vitest unit + component tests | 103 tests pass |
| `npm run build` | Next.js production build | 21 routes, 0 errors |

**Note**: Tests require `NODE_OPTIONS="--max-old-space-size=4096"`.

---

## 10. Summary of What D4 Must Provide

| Priority | Item | Description |
|----------|------|-------------|
| **P0** | Auth service (Keycloak) | Login/logout/token validation with role claims |
| **P0** | API gateway routing | Route `/api/*` to correct backend services |
| **P0** | CORS configuration | Allow D3 frontend origin |
| **P0** | WebSocket support | Gateway must support Socket.IO upgrade |
| **P0** | TLS/HTTPS | Encrypted traffic in production |
| **P1** | Role-based authorization | Enforce RBAC at gateway level |
| **P1** | Docker deployment | Containerize and deploy D3 build |
| **P1** | Environment config | Provide production env vars |
| **P1** | Rate limiting | Protect auth endpoints |
| **P2** | Monitoring | Prometheus metrics for D3 service |
| **P2** | Logging | Centralized log aggregation (ELK) |
| **P2** | CSP headers | Content-Security-Policy at gateway |
| **P2** | Audit logging | Record admin operations |
