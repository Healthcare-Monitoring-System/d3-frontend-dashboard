/**
 * Staff / user types for MediCare system.
 */

export interface Doctor {
  id: string;
  name: string;
  email: string;
  role: 'doctor';
  specialization: string;
  /** ISO date string — account creation date */
  created: string;
}
