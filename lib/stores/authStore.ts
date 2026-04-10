import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'doctor' | 'patient' | 'admin';
  avatar?: string;
  specialization?: string; // For doctors
  condition?: string; // For patients
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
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

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          // Mock login - will be replaced with real API
          const mockUsers: Record<string, User> = {
            'doctor@test.com': {
              id: 'D001',
              name: 'Dr. Sarah Johnson',
              email: 'doctor@test.com',
              role: 'doctor',
              specialization: 'Cardiology',
            },
            'patient@test.com': {
              id: 'P001',
              name: 'John Doe',
              email: 'patient@test.com',
              role: 'patient',
              condition: 'Cardiac Monitoring',
            },
            'admin@test.com': {
              id: 'A001',
              name: 'Admin User',
              email: 'admin@test.com',
              role: 'admin',
            },
          };

          const user = mockUsers[email.toLowerCase()];
          if (user && password === 'password') {
            set({
              user,
              token: 'mock-jwt-token-' + Date.now(),
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            throw new Error('Invalid credentials');
          }
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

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
