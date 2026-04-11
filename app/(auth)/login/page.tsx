'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/authStore';
import { mockLogin } from '@/lib/api/mock/mockApi';
import { useRouter } from 'next/navigation';

const ROLE_HOME: Record<string, string> = {
  doctor: '/doctor/dashboard',
  patient: '/patient/dashboard',
  admin: '/admin/dashboard',
};

type Mode = 'signin' | 'signup';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<Mode>('signin');

  // Read ?tab param from nav links
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'signup') setMode('signup');
    else setMode('signin');
  }, [searchParams]);

  // Sign-in state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Sign-up state
  const [suEmail, setSuEmail] = useState('');
  const [suPassword, setSuPassword] = useState('');
  const [suConfirm, setSuConfirm] = useState('');
  const [showSuPw, setShowSuPw] = useState(false);
  const [showSuConfirm, setShowSuConfirm] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [suError, setSuError] = useState('');
  const [suLoading, setSuLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) { setError('Email is required.'); return; }
    if (!password) { setError('Password is required.'); return; }
    setIsLoading(true);
    try {
      const { user, token } = await mockLogin(email.trim(), password);
      useAuthStore.setState({ user, token, isAuthenticated: true, isLoading: false });
      router.replace(ROLE_HOME[user.role] ?? '/login');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuError('');
    if (!suEmail.trim()) { setSuError('Email is required.'); return; }
    if (!suPassword) { setSuError('Password is required.'); return; }
    if (suPassword !== suConfirm) { setSuError('Passwords do not match.'); return; }
    if (!agreeTerms) { setSuError('You must agree to the Terms & Policies.'); return; }
    setSuLoading(true);
    // Mock: sign-up just tries to log in with the demo account
    try {
      const { user, token } = await mockLogin(suEmail.trim(), suPassword);
      useAuthStore.setState({ user, token, isAuthenticated: true, isLoading: false });
      router.replace(ROLE_HOME[user.role] ?? '/login');
    } catch {
      setSuError('Sign up is in demo mode. Use an existing demo account email.');
      setSuLoading(false);
    }
  };

  const inputClass = 'w-full h-[50px] px-[18px] rounded-xl border-2 border-gray-200 bg-white text-gray-700 text-base placeholder-gray-400 focus:outline-none focus:border-navy transition-colors';
  const labelClass = 'block text-[15.2px] font-bold text-gray-700 mb-1.5';

  return (
    <div className="w-full max-w-[500px]">
      <div className="bg-white rounded-[25px] overflow-hidden shadow-[0_8px_40px_#2a4a6b18]">
        <div className="py-6 px-[50px] pb-10">

          {/* App icon */}
          <div className="flex justify-center">
            <div className="w-[50px] h-[50px] rounded-xl bg-linear-to-b from-navy to-sky-dark flex items-center justify-center shadow-md">
              <svg className="w-[18px] h-[18px] text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 6h-2.18c.07-.44.18-.88.18-1.25C18 3.12 16.88 2 15.5 2c-.74 0-1.39.28-1.84.7L12 4.34 10.34 2.7C9.89 2.28 9.24 2 8.5 2 7.12 2 6 3.12 6 4.5c0 .37.11.81.18 1.25H4c-1.1 0-2 .9-2 2v3c0 .55.45 1 1 1h17c.55 0 1-.45 1-1V8c0-1.1-.9-2-2-2z"/>
                <path d="M11 13H4v6c0 1.1.9 2 2 2h5v-8zm9 0h-7v8h5c1.1 0 2-.9 2-2v-6z"/>
              </svg>
            </div>
          </div>

          <p className="text-center font-heading text-[21.6px] tracking-[-0.22px] text-navy mt-3">D3 Healthcare</p>
          <h1 className="text-center text-[32px] font-bold text-gray-900 leading-tight mt-1">
            {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-center text-base text-gray-500 mt-1 mb-5">
            {mode === 'signin' ? 'Sign in to access your account' : 'Sign up to get started'}
          </p>

          {/* Tab toggle */}
          <div className="flex h-[47px] p-1 mb-6 rounded-xl" style={{backgroundColor: '#f1f5f9'}}>
            <button
              type="button"
              onClick={() => { setMode('signin'); setError(''); }}
              className="flex-1 rounded-[9px] text-[13.3px] font-bold transition-all duration-200"
              style={mode === 'signin'
                ? {backgroundColor: '#fff', color: '#1e3a8a', boxShadow: '0 2px 4px -1px rgba(0,0,0,0.1)'}
                : {backgroundColor: 'transparent', color: '#475569'}}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setSuError(''); }}
              className="flex-1 rounded-[9px] text-[13.3px] font-bold transition-all duration-200"
              style={mode === 'signup'
                ? {backgroundColor: '#fff', color: '#1e3a8a', boxShadow: '0 2px 4px -1px rgba(0,0,0,0.1)'}
                : {backgroundColor: 'transparent', color: '#475569'}}
            >
              Sign Up
            </button>
          </div>

          {/* ── SIGN IN FORM ── */}
          {mode === 'signin' && (
            <>
              {/* Demo hint */}
              <div className="mb-5 p-3 bg-sky-pale border border-sky/30 rounded-xl text-sm text-text-secondary">
                <strong className="text-navy">Demo:</strong>{' '}
                <span className="font-mono">doctor@test.com</span> /{' '}
                <span className="font-mono">patient@test.com</span> /{' '}
                <span className="font-mono">admin@test.com</span>
                {' — '}password: <span className="font-mono">password</span>
              </div>

              <form onSubmit={handleSignIn} noValidate className="space-y-4">
                <div>
                  <label className={labelClass}>Email Address</label>
                  <input
                    type="email"
                    className={inputClass}
                    placeholder="abc@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label className={labelClass}>Password</label>
                  <div className="relative">
                    <input
                      type={showPw ? 'text' : 'password'}
                      className={inputClass + ' pr-12'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(!showPw)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      tabIndex={-1}
                    >
                      {showPw ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      )}
                    </button>
                  </div>
                </div>

                {error && <p role="alert" className="text-sm text-critical font-medium">{error}</p>}

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-[18px] h-[18px] rounded border border-gray-400 accent-navy cursor-pointer"
                    />
                    <span className="text-[15.2px] text-gray-500">Remember me</span>
                  </label>
                  <Link href="/forgot-password" className="text-[15.2px] text-sky-dark hover:text-navy transition-colors">
                    Forgot password?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-[53px] rounded-xl font-bold text-[17.6px] text-white bg-linear-to-r from-slate to-navy disabled:opacity-60 disabled:cursor-not-allowed transition-opacity mt-2 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <><svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg> Signing in…</>
                  ) : 'Sign In'}
                </button>
              </form>
            </>
          )}

          {/* ── SIGN UP FORM ── */}
          {mode === 'signup' && (
            <form onSubmit={handleSignUp} noValidate className="space-y-4">
              <div>
                <label className={labelClass}>Email Address</label>
                <input
                  type="email"
                  className={inputClass}
                  placeholder="abc@gmail.com"
                  value={suEmail}
                  onChange={(e) => setSuEmail(e.target.value)}
                  autoComplete="email"
                  disabled={suLoading}
                />
              </div>

              <div>
                <label className={labelClass}>Password</label>
                <div className="relative">
                  <input
                    type={showSuPw ? 'text' : 'password'}
                    className={inputClass + ' pr-12'}
                    placeholder="Enter password"
                    value={suPassword}
                    onChange={(e) => setSuPassword(e.target.value)}
                    autoComplete="new-password"
                    disabled={suLoading}
                  />
                  <button type="button" onClick={() => setShowSuPw(!showSuPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600" tabIndex={-1}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  </button>
                </div>
              </div>

              <div>
                <label className={labelClass}>Confirm Password</label>
                <div className="relative">
                  <input
                    type={showSuConfirm ? 'text' : 'password'}
                    className={inputClass + ' pr-12'}
                    placeholder="Confirm your password"
                    value={suConfirm}
                    onChange={(e) => setSuConfirm(e.target.value)}
                    autoComplete="new-password"
                    disabled={suLoading}
                  />
                  <button type="button" onClick={() => setShowSuConfirm(!showSuConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600" tabIndex={-1}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  </button>
                </div>
              </div>

              {suError && <p role="alert" className="text-sm text-critical font-medium">{suError}</p>}

              <label className="flex items-center gap-2 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-[18px] h-[18px] rounded border border-gray-400 accent-navy cursor-pointer"
                  disabled={suLoading}
                />
                <span className="text-[15.2px] text-gray-500">Agree to Terms &amp; Policies</span>
              </label>

              <button
                type="submit"
                disabled={suLoading}
                className="w-full h-[53px] rounded-xl font-bold text-[17.6px] text-white bg-linear-to-r from-slate to-navy disabled:opacity-60 disabled:cursor-not-allowed transition-opacity flex items-center justify-center gap-2"
              >
                {suLoading ? (
                  <><svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg> Creating account…</>
                ) : 'Sign Up'}
              </button>
            </form>
          )}

          {/* Divider + Google */}
          <div className="mt-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400 uppercase tracking-widest">or continue with</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>
            <button
              type="button"
              disabled
              className="w-full h-[53px] flex items-center justify-center gap-3 rounded-xl border-2 border-gray-200 bg-white text-gray-600 text-base opacity-50 cursor-not-allowed"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Google (coming soon)
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="w-full max-w-[500px] h-[500px] bg-white rounded-[25px] animate-pulse" />}>
      <LoginForm />
    </Suspense>
  );
}