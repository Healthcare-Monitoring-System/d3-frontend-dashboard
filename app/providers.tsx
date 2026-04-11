'use client';

import { useEffect } from 'react';
import { useThemeStore } from '@/lib/stores/themeStore';

/**
 * Providers — wraps the app with client-side context.
 * Theme is applied here so the HTML class is set once on mount.
 */
export default function Providers({ children }: { children: React.ReactNode }) {
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return <>{children}</>;
}
