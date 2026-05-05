'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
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
    <div className="ui-auth-shell">
      <div>This div does noting</div>
      <Card className="ui-auth-card" padding="lg">
        <div className="ui-auth-header">
          <div className="ui-auth-badge">
            <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-heading font-bold tracking-tight text-text-primary sm:text-4xl">
              Forgot Password?
            </h1>
            <p className="mx-auto max-w-md text-sm leading-6 text-text-secondary sm:text-base">
              {submitted
                ? 'Check your inbox for a reset link.'
                : "Enter your email and we'll send you a reset link."}
            </p>
          </div>
        </div>

        <div className="mt-8">
          {submitted ? (
            <div className="space-y-4">
              <div className="ui-auth-success text-center text-sm font-medium">
                If <strong>{email}</strong> is registered, you&apos;ll receive an email shortly.
              </div>
              <Link href="/login" className="ui-button-base ui-button-secondary flex w-full min-h-12 rounded-xl px-6 text-base">
                Back to Sign In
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
                helperText="We’ll email reset instructions if this address is registered."
              />

              {error && (
                <p role="alert" className="text-sm font-medium text-critical">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isLoading}
                fullWidth
              >
                Send Reset Link
              </Button>

              <div className="pt-1 text-center">
                <Link
                  href="/login"
                  className="text-sm font-medium text-sky-dark transition-colors hover:text-navy"
                >
                  ← Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </Card>
    </div>
  );
}
