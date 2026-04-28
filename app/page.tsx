'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/authStore';
import { ROLE_HOME } from '@/lib/utils/constants';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated && user) {
      router.replace(ROLE_HOME[user.role] ?? '/login');
    } else {
      router.replace('/login');
    }
  }, [isAuthenticated, user, router]);

  return null;
}