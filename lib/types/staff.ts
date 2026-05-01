/**
 * Staff / user types for MediCare system.
 */

export interface Doctor {
  id: string;
  name: string;
  email: string;
  role: 'doctor';
  specialization: string;
  avatarUrl?: string;
  /** ISO date string — account creation date */
  created: string;
}
