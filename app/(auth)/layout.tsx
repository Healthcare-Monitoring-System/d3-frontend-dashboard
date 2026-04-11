import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign In — D3 Healthcare',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-screen flex flex-col relative overflow-hidden"
      style={{
        background: 'linear-gradient(151deg, rgba(185,212,238,1) 0%, rgba(216,234,247,1) 35%, rgba(253,246,237,1) 65%, rgba(255,255,255,1) 100%)',
      }}
    >
      {/* Radial gradient overlay */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden
        style={{
          background:
            'radial-gradient(50% 50% at 34% 37%, rgba(143,184,217,0.3) 0%, transparent 55%), radial-gradient(50% 50% at 66% 63%, rgba(185,212,238,0.45) 0%, transparent 60%)',
        }}
      />

      {/* Frosted nav */}
      <nav className="relative z-10 h-[62px] flex items-center justify-between px-8 border-b border-[#b9d4ee66] bg-white/75 backdrop-blur-[9px] shadow-[0_2px_16px_#2a4a6b12]">
        <div className="flex items-center gap-2">
          <div className="w-[10px] h-[10px] rounded-full bg-[#4aaa82]" />
          <span style={{fontFamily: 'var(--font-poppins)', fontSize: '21.6px', letterSpacing: '-0.22px', color: '#2a4a6b'}}>
            D3 Healthcare
          </span>
        </div>
        <div className="flex items-center gap-1">
          <a
            href="/login?tab=signin"
            className="px-[17.6px] py-[7.2px] rounded-lg text-sm font-medium transition-colors"
            style={{backgroundColor: '#2a4a6b', color: '#fff'}}
          >
            Log In
          </a>
          <a
            href="/login?tab=signup"
            className="px-[17.6px] py-[7.2px] rounded-lg text-sm font-medium transition-colors hover:bg-sky-100"
            style={{color: '#5a7a96'}}
          >
            Sign Up
          </a>
        </div>
      </nav>

      {/* Page body */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-10">
        {children}
      </main>
    </div>
  );
}
