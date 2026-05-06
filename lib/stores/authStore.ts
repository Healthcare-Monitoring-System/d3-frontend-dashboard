import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  role: 'doctor' | 'patient' | 'admin' | 'h_admin';
  avatar?: string;
  /** The row ID from the domain table (doctor.doctor_id or patients.id).
   *  Used to scope data queries to only the logged-in user's records. */
  domainId?: string;
  organizationId?: string;
  specialization?: string; // For doctors
  condition?: string; // For patients
  username?: string;
  age?: number;
  contactNo?: string | null;
  birthDay?: string | null;
  gender?: 'male' | 'female' | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  logout: () => void;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },

      setUser: (user: User) => {
        set({ user });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
