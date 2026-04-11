'use client';

import { useEffect, useLayoutEffect } from 'react';
import { useThemeStore } from '@/lib/stores/themeStore';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Providers — wraps the app with client-side context.
 * Theme is applied synchronously via useLayoutEffect to prevent flash.
 */
export default function Providers({ children }: { children: React.ReactNode }) {
  const theme = useThemeStore((s) => s.theme);

  useIsomorphicLayoutEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return <>{children}</>;
}
