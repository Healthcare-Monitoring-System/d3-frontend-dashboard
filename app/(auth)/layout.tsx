import type { Metadata } from 'next';
import { AuthNavWrapper } from '@/components/layout/AuthNavWrapper';

export const metadata: Metadata = {
  title: 'Sign In — MediPulse',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-screen flex flex-col relative overflow-hidden"
      style={{
        background: 'linear-gradient(151deg, var(--color-auth-gradient-1) 0%, var(--color-auth-gradient-2) 35%, var(--color-auth-gradient-3) 65%, var(--color-auth-gradient-4) 100%)',
      }}
    >
      {/* Ambient background bubbles */}
      <div className="ui-bg-bubble ui-bg-bubble-1" aria-hidden="true" />
      <div className="ui-bg-bubble ui-bg-bubble-2" aria-hidden="true" />
      <div className="ui-bg-bubble ui-bg-bubble-3" aria-hidden="true" />

      {/* Navbar — reads ?tab= to highlight active button */}
      <AuthNavWrapper />

      {/* Page body */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-8 sm:py-10">
        {children}
      </main>
    </div>
  );
}
