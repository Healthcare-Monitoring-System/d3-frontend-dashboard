'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/authStore';

export default function UnapprovedInfoPage() {
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);

  async function handleSignOut() {
    await logout();
    router.replace('/login');
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <div
        className="rounded-2xl p-8 text-center"
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
        }}
      >
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(250, 173, 20, 0.15)' }}
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ color: '#faad14' }}
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
        </div>

        <h1
          className="text-2xl font-bold mb-3"
          style={{ color: 'var(--color-text-primary)' }}
        >
          Account Pending Approval
        </h1>

        <p
          className="text-sm leading-relaxed mb-6"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Your account has been created successfully. An administrator needs to
          review and approve your account before you can access the platform.
          You will be able to log in once your account is approved.
        </p>

        <p
          className="text-xs mb-8"
          style={{ color: 'var(--color-text-muted, var(--color-text-secondary))' }}
        >
          If you believe this is a mistake or need urgent access, please contact
          your healthcare facility administrator.
        </p>

        <button
          onClick={handleSignOut}
          className="w-full py-2.5 px-4 rounded-xl text-sm font-medium transition-opacity hover:opacity-80"
          style={{
            background: 'var(--color-primary)',
            color: '#fff',
          }}
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
