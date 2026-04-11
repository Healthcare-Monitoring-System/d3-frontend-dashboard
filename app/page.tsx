'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/authStore';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated && user) {
      const roleHome: Record<string, string> = {
        doctor: '/doctor/dashboard',
        patient: '/patient/dashboard',
        admin: '/admin/dashboard',
      };
      router.replace(roleHome[user.role] ?? '/login');
    } else {
      router.replace('/login');
    }
  }, [isAuthenticated, user, router]);

  return null;
}