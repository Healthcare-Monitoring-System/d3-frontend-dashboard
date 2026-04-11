import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign In — D3 Healthcare',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-linear-to-br from-sky via-sky-light to-warning-bg relative overflow-hidden">
      {/* Radial gradient overlay (matches reference) */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        <div className="absolute inset-0" style={{background: 'radial-gradient(50% 50% at 34% 37%, rgba(143,184,217,0.3) 0%, transparent 55%), radial-gradient(50% 50% at 66% 63%, rgba(185,212,238,0.45) 0%, transparent 60%)'}} />
      </div>

      {/* Frosted nav */}
      <nav className="relative z-10 h-[62px] flex items-center justify-between px-8 border-b border-sky/40 bg-white/75 backdrop-blur-[9px] shadow-[0_2px_16px_#2a4a6b12]">
        <div className="flex items-center gap-2">
          <div className="w-[10px] h-[10px] rounded-full bg-normal" />
          <span className="font-heading text-[21.6px] tracking-[-0.22px] text-navy">D3 Healthcare</span>
        </div>
        <div className="flex items-center gap-1">
          <a href="/login" className="px-[17.6px] py-[7.2px] rounded-lg bg-navy text-white text-sm font-medium hover:bg-navy/90 transition-colors">Log In</a>
          <a href="/login" className="px-[17.6px] py-[7.2px] rounded-lg text-slate text-sm font-medium hover:bg-sky-pale transition-colors">Sign Up</a>
        </div>
      </nav>

      {/* Page body */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-10">
        {children}
      </main>
    </div>
  );
}
