import type { Metadata } from 'next';
import { AuthNavButtons } from '@/components/layout/AuthNavButtons';

export const metadata: Metadata = {
  title: 'Sign In — D3 Healthcare',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-screen flex flex-col relative overflow-hidden"
      style={{
        background: 'linear-gradient(151deg, var(--color-auth-gradient-1) 0%, var(--color-auth-gradient-2) 35%, var(--color-auth-gradient-3) 65%, var(--color-auth-gradient-4) 100%)',
      }}
    >
      {/* Radial gradient overlay */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden
        style={{
          background:
            'radial-gradient(50% 50% at 34% 37%, rgba(var(--color-sky-dark-rgb, 143, 184, 217), 0.3) 0%, transparent 55%), radial-gradient(50% 50% at 66% 63%, rgba(var(--color-sky-rgb, 185, 212, 238), 0.45) 0%, transparent 60%)',
        }}
      />

      {/* Frosted nav */}
      <nav className="ui-shell-topbar relative z-10 flex min-h-[62px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="w-[10px] h-[10px] rounded-full bg-normal" />
          <span className="font-heading text-lg tracking-tight text-navy sm:text-[21.6px]">
            D3 Healthcare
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
