/**
 * App-wide constants for MediCare Monitoring System
 */

export const APP_NAME = 'MediCare Monitoring System';
export const APP_VERSION = '1.0.0';

export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  socketUrl: process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001',
  timeout: 30000,
} as const;

export const API_ENDPOINTS = {
  login: "/auth/login",
  logout: "/auth/logout",
  me: "/auth/me",
  patients: "/patients",
  patientById: (id: string) => `/patients/${id}`,
  patientVitals: (id: string) => `/patients/${id}/vitals`,
  devices: "/devices",
} as const;

export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001";

export const SOCKET_EVENTS = {
  JOIN_ROOM: "join_room",
  LEAVE_ROOM: "leave_room",
  VITAL_UPDATE: "vital_update",
  NEW_ALERT: "new_alert",
} as const;

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  DOCTOR: {
    DASHBOARD: '/doctor/dashboard',
    PATIENTS: '/doctor/patients',
    PATIENT_OVERVIEW: (id: string) => `/doctor/patients/${id}`,
  },
  PATIENT: {
    DASHBOARD: '/patient/dashboard',
    MY_HEALTH: '/patient/my-health',
  },
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
  },
  HOSPITAL_ADMIN: {
    DASHBOARD: '/hospital-admin/dashboard',
    DOCTORS: '/hospital-admin/doctors',
    PATIENTS: '/hospital-admin/patients',
    ASSIGNMENTS: '/hospital-admin/assignments',
    DEVICES: '/hospital-admin/devices',
    ALERTS: '/hospital-admin/alerts',
    SETTINGS: '/hospital-admin/settings',
  },
} as const;

export const VITAL_UPDATE_INTERVAL = 2000;

export const NOTIFICATION = {
  AUTO_DISMISS_TIME: 5000,
  MAX_TOASTS: 5,
} as const;

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
} as const;

export const STATUS_COLORS = {
  safe: "#3fb950",
  warning: "#f59e0b",
  critical: "#ef4444",
} as const;

export const USER_ROLES = {
  DOCTOR: "doctor",
  PATIENT: "patient",
  ADMIN: "admin",
  HOSPITAL_ADMIN: 'hospital_admin',
} as const;

export const VALIDATION = {
  PASSWORD_MIN_LENGTH: 8,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
} as const;

export const STORAGE_KEYS = {
  AUTH_TOKEN: "healthcare_auth_token",
  THEME: "healthcare_theme",
} as const;

/**
 * Role → home page mapping — single source of truth.
 * Used by RoleLayout, useAuth, login page, and app root.
 */
export const ROLE_HOME: Record<string, string> = {
  doctor: '/doctor/dashboard',
  patient: '/patient/dashboard',
  admin: '/admin/dashboard',
  hospital_admin: '/hospital-admin/dashboard',
} as const;
