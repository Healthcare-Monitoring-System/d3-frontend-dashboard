import type { Metadata } from 'next';
import { AuthNavButtons } from '@/components/layout/AuthNavButtons';

export const metadata: Metadata = {
  title: 'Sign In — MediCare',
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

      {/* Frosted nav */}
      <nav className="ui-shell-topbar relative z-10 flex min-h-[62px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="w-[10px] h-[10px] rounded-full bg-normal" />
          <span className="font-heading text-lg tracking-tight text-navy sm:text-[21.6px]">
            MediCare
          </span>
        </div>
        <AuthNavButtons />
      </nav>

      {/* Page body */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-8 sm:py-10">
        {children}
      </main>
    </div>
  );
}
