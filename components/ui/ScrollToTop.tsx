'use client';

import { useEffect, useState, type RefObject } from 'react';
import { cn } from '@/lib/utils/cn';

interface ScrollToTopProps {
  containerRef?: RefObject<HTMLElement | null>;
}

export function ScrollToTop({ containerRef }: ScrollToTopProps = {}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = containerRef?.current ?? window;
    const getScroll = () =>
      el === window ? window.scrollY : (el as HTMLElement).scrollTop;
    const onScroll = () => setVisible(getScroll() > 280);
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [containerRef]);

  const scrollUp = () => {
    const el = containerRef?.current;
    if (el) el.scrollTo({ top: 0, behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      onClick={scrollUp}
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
