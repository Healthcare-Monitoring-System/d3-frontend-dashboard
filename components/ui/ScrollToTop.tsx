'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils/cn';

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 280);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top"
      style={{
        background: 'var(--scroll-top-bg)',
        borderColor: 'var(--scroll-top-border)',
        color: 'var(--scroll-top-arrow)',
      }}
      className={cn(
        'fixed bottom-6 right-6 z-50',
        'h-11 w-11 rounded-full',
        'flex items-center justify-center',
        'border shadow-md backdrop-blur-sm',
        'hover:shadow-lg hover:scale-110',
        'transition-all duration-200 ease-out',
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-4 pointer-events-none'
      )}
    >
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    </button>
  );
}
