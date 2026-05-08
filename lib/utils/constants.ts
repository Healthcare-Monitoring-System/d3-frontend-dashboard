/**
 * App-wide constants for MediPulse Monitoring System
 */

export const APP_NAME = 'MediPulse Monitoring System';
export const APP_VERSION = '1.0.0';

export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'https://api.medipulse.life',
  socketUrl: process.env.NEXT_PUBLIC_SOCKET_URL || 'https://api.medipulse.life',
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

export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "https://api.medipulse.life";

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
    DASHBOARD: '/h-admin/dashboard',
    DOCTORS: '/h-admin/doctors',
    PATIENTS: '/h-admin/patients',
    ASSIGNMENTS: '/h-admin/assignments',
    DEVICES: '/h-admin/devices',
    ALERTS: '/h-admin/alerts',
    SETTINGS: '/h-admin/settings',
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
  HOSPITAL_ADMIN: 'h_admin',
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
  doctor:  '/doctor/dashboard',
  patient: '/patient/dashboard',
  admin:   '/admin/dashboard',
  h_admin: '/h-admin/dashboard',
} as const;
