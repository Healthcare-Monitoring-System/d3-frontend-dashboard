'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { mockForgotPassword } from '@/lib/api/mock/mockApi';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    setIsLoading(true);
    try {
      await mockForgotPassword(email.trim());
      setSubmitted(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[500px]">
      <div className="bg-surface rounded-[25px] overflow-hidden shadow-[0_8px_40px_rgba(42,74,107,0.09)]">
        <div className="px-[50px] pt-8 pb-10">
          {/* Icon */}
          <div className="flex justify-center mb-3">
            <div className="w-[50px] h-[50px] rounded-xl bg-linear-to-b from-navy to-sky-dark flex items-center justify-center shadow-md">
              <svg className="w-[18px] h-[18px] text-on-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
          </div>

          <h1 className="text-center text-[28px] font-bold text-text-primary leading-tight">
            Forgot Password?
          </h1>
          <p className="text-center text-base text-text-muted mt-1 mb-6">
            {submitted
              ? "Check your inbox for a reset link."
              : "Enter your email and we'll send you a reset link."}
          </p>

          {submitted ? (
            <div className="space-y-4">
              <div className="p-4 bg-normal-bg border border-normal/20 rounded-xl text-sm text-normal font-medium text-center">
                If <strong>{email}</strong> is registered, you'll receive an email shortly.
              </div>
              <Link href="/login">
                <Button variant="secondary" size="lg" className="w-full">
                  Back to Sign In
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                disabled={isLoading}
              />

              {error && (
                <p role="alert" className="text-sm text-critical font-medium">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isLoading}
                className="w-full"
              >
                Send Reset Link
              </Button>

              <div className="text-center pt-1">
                <Link
                  href="/login"
                  className="text-sm text-sky-dark hover:text-navy font-medium transition-colors"
                >
                  ← Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
