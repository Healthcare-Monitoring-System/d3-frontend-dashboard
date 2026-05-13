/**
 * Staff / user types for MediPulse system.
 */

export interface Doctor {
  id: string;
  userId?: string;
  name: string;
  // New schema fields
  firstName?: string;
  lastName?: string;
  email: string;
  role: 'doctor';
  specialization?: string;
  avatarUrl?: string;
  gender?: 'male' | 'female' | null;
  contactNo?: string | null;
  organizationId?: string | null;
  organizationName?: string | null;
  isOnline?: boolean;
  // Backward-compat alias used by existing components
  display_name?: string;
  /** ISO date string — account creation date */
  created?: string;
}
