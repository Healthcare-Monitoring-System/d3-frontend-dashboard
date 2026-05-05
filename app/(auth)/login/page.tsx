"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/lib/stores/authStore";
import { mockLogin, mockSignUp } from "@/lib/api/mock/mockApi";
import { ROLE_HOME } from "@/lib/utils/constants";

type Mode = "signin" | "signup";

function EyeIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
      />
    </svg>
  );
}

function PasswordField({
  id,
  label,
  placeholder,
  value,
  onChange,
  autoComplete,
  disabled,
  show,
  onToggle,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  autoComplete: string;
  disabled: boolean;
  show: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="w-full space-y-1.5">
      <label htmlFor={id} className="ui-label">
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          fullWidth
          className="pr-12"
        />
        <button
          type="button"
          onClick={onToggle}
          className="ui-button-ghost ui-focus-ring absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-text-muted hover:text-text-primary"
          aria-label={
            show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`
          }
          aria-pressed={show}
          disabled={disabled}
        >
          {show ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
    </div>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode: Mode = searchParams.get("tab") === "signup" ? "signup" : "signin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [suEmail, setSuEmail] = useState("");
  const [suUsername, setSuUsername] = useState("");
  const [suAge, setSuAge] = useState("");
  const [suPassword, setSuPassword] = useState("");
  const [suConfirm, setSuConfirm] = useState("");
  const [showSuPw, setShowSuPw] = useState(false);
  const [showSuConfirm, setShowSuConfirm] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [suError, setSuError] = useState("");
  const [suLoading, setSuLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) {
      setError("Email is required.");
      return;
    }
    if (!password) {
      setError("Password is required.");
      return;
    }
    setIsLoading(true);
    try {
      const { user, token } = await mockLogin(email.trim(), password);
      useAuthStore.setState({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });
      router.replace(ROLE_HOME[user.role] ?? "/login");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Login failed. Please try again.",
      );
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuError("");
    if (!suUsername.trim()) {
      setSuError("Username is required.");
      return;
    }
    if (suUsername.trim().length < 2) {
      setSuError("Username must be at least 2 characters.");
      return;
    }
    const parsedAge = parseInt(suAge, 10);
    if (!suAge.trim() || isNaN(parsedAge)) {
      setSuError("Age is required.");
      return;
    }
    if (parsedAge < 1 || parsedAge > 120) {
      setSuError("Age must be between 1 and 120.");
      return;
    }
    if (!suEmail.trim()) {
      setSuError("Email is required.");
      return;
    }
    if (!suPassword) {
      setSuError("Password is required.");
      return;
    }
    if (suPassword !== suConfirm) {
      setSuError("Passwords do not match.");
      return;
    }
    if (!agreeTerms) {
      setSuError("You must agree to the Terms & Policies.");
      return;
    }
    setSuLoading(true);
    try {
      const { user, token } = await mockSignUp({
        email: suEmail.trim(),
        password: suPassword,
        username: suUsername.trim(),
        age: parsedAge,
      });
      useAuthStore.setState({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });
      router.replace(ROLE_HOME[user.role] ?? "/login");
    } catch (err: unknown) {
      setSuError(
        err instanceof Error
          ? err.message
          : "Sign up failed. Please try again.",
      );
      setSuLoading(false);
    }
  };

  return (
    <div className="ui-auth-shell">
      <Card className="ui-auth-card w-full" padding="lg">
        <div className="ui-auth-header">
          <div className="ui-auth-badge">
            <svg
              className="h-[18px] w-[18px]"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M20 6h-2.18c.07-.44.18-.88.18-1.25C18 3.12 16.88 2 15.5 2c-.74 0-1.39.28-1.84.7L12 4.34 10.34 2.7C9.89 2.28 9.24 2 8.5 2 7.12 2 6 3.12 6 4.5c0 .37.11.81.18 1.25H4c-1.1 0-2 .9-2 2v3c0 .55.45 1 1 1h17c.55 0 1-.45 1-1V8c0-1.1-.9-2-2-2z" />
              <path d="M11 13H4v6c0 1.1.9 2 2 2h5v-8zm9 0h-7v8h5c1.1 0 2-.9 2-2v-6z" />
            </svg>
          </div>

          <div className="space-y-2">
            <p className="font-heading text-xl tracking-tight text-navy">
              MediCare
            </p>
            <div className="space-y-1">
              <h1 className="text-3xl font-heading font-bold tracking-tight text-text-primary sm:text-4xl">
                {mode === "signin" ? "Welcome Back" : "Create Account"}
              </h1>
              <p className="mx-auto max-w-md text-sm leading-6 text-text-secondary sm:text-base">
                {mode === "signin"
                  ? "Sign in to access your dashboard and continue monitoring care."
                  : "Create your account to explore the healthcare monitoring demo."}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 w-full space-y-6">
          <div
            className="ui-auth-tabs w-full"
            role="tablist"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signin"}
              onClick={() => {
                setError("");
                router.replace("/login?tab=signin");
              }}
              className={`ui-auth-tab ${mode === "signin" ? "ui-auth-tab-active" : ""}`}
              style={{
                color:
                  mode !== "signin"
                    ? "var(--color-login-button-inactive)"
                    : undefined,
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => {
                setSuError("");
                router.replace("/login?tab=signup");
              }}
              className={`ui-auth-tab ${mode === "signup" ? "ui-auth-tab-active" : ""}`}
              style={{
                color:
                  mode !== "signup"
                    ? "var(--color-login-button-inactive)"
                    : undefined,
              }}
            >
              Sign Up
            </button>
          </div>

          {mode === "signin" && (
            <>
              <div className="ui-auth-note space-y-3 text-sm">
                <div className="space-y-1">
                  <p className="font-semibold text-navy">Demo accounts</p>
                  <p className="text-text-secondary">
                    Use any of these credentials to enter the app quickly.
                  </p>
                </div>
                <div className="ui-auth-demo-grid">
                  <div className="ui-auth-demo-item">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-secondary">
                      Doctor
                    </p>
                    <p className="mt-1 break-all font-mono text-[13px] text-text-primary">
                      doctor@test.com
                    </p>
                  </div>
                  <div className="ui-auth-demo-item">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-secondary">
                      Patient
                    </p>
                    <p className="mt-1 break-all font-mono text-[13px] text-text-primary">
                      patient@test.com
                    </p>
                  </div>
                  <div className="ui-auth-demo-item sm:col-span-2">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-secondary">
                          Admin
                        </p>
                        <p className="mt-1 break-all font-mono text-[13px] text-text-primary">
                          admin@test.com
                        </p>
                      </div>
                      <div className="rounded-lg bg-surface px-3 py-2 shadow-xs">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
                          Password
                        </p>
                        <p className="mt-1 font-mono text-[13px] text-text-primary">
                          password
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="ui-auth-demo-item sm:col-span-2">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-secondary">
                          Hospital Admin
                        </p>
                        <p className="mt-1 break-all font-mono text-[13px] text-text-primary">
                          hospitaladmin@demo.com
                        </p>
                      </div>
                      <div className="rounded-lg bg-surface px-3 py-2 shadow-xs">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-secondary">
                          Password
                        </p>
                        <p className="mt-1 font-mono text-[13px] text-text-primary">
                          password123
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleSignIn}
                noValidate
                className="w-full space-y-4"
              >
                <Input
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  disabled={isLoading}
                  fullWidth
                  helperText="Use one of the demo emails above to enter the app."
                />

                <PasswordField
                  id="signin-password"
                  label="Password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={isLoading}
                  show={showPw}
                  onToggle={() => setShowPw((value) => !value)}
                />

                {error && (
                  <p role="alert" className="text-sm font-medium text-critical">
                    {error}
                  </p>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <label className="flex items-center gap-2 text-sm text-text-secondary">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-[18px] w-[18px] cursor-pointer rounded border border-card-border accent-navy"
                    />
                    Remember me
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-sm font-medium text-sky-dark transition-colors hover:text-navy"
                  >
                    Forgot password?
                  </Link>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={isLoading}
                  fullWidth
                >
                  Sign In
                </Button>
              </form>
            </>
          )}

          {mode === "signup" && (
            <form
              onSubmit={handleSignUp}
              noValidate
              className="w-full space-y-4"
            >
              <Input
                label="Username"
                type="text"
                value={suUsername}
                onChange={(e) => setSuUsername(e.target.value)}
                placeholder="Choose a username"
                autoComplete="username"
                disabled={suLoading}
                fullWidth
              />

              <Input
                label="Age"
                type="number"
                value={suAge}
                onChange={(e) => setSuAge(e.target.value)}
                placeholder="Your age"
                autoComplete="off"
                disabled={suLoading}
                fullWidth
                min={1}
                max={120}
              />

              <Input
                label="Email Address"
                type="email"
                value={suEmail}
                onChange={(e) => setSuEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                disabled={suLoading}
                fullWidth
              />

              <PasswordField
                id="signup-password"
                label="Password"
                placeholder="Create a password"
                value={suPassword}
                onChange={(e) => setSuPassword(e.target.value)}
                autoComplete="new-password"
                disabled={suLoading}
                show={showSuPw}
                onToggle={() => setShowSuPw((value) => !value)}
              />

              <PasswordField
                id="signup-confirm-password"
                label="Confirm Password"
                placeholder="Confirm your password"
                value={suConfirm}
                onChange={(e) => setSuConfirm(e.target.value)}
                autoComplete="new-password"
                disabled={suLoading}
                show={showSuConfirm}
                onToggle={() => setShowSuConfirm((value) => !value)}
              />

              {suError && (
                <p role="alert" className="text-sm font-medium text-critical">
                  {suError}
                </p>
              )}

              <label className="flex items-start gap-2 text-sm leading-6 text-text-secondary">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-1 h-[18px] w-[18px] cursor-pointer rounded border border-card-border accent-navy"
                  disabled={suLoading}
                />
                <span>Agree to Terms &amp; Policies</span>
              </label>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={suLoading}
                fullWidth
              >
                Sign Up
              </Button>
            </form>
          )}

          <div className="pt-2">
            <div className="mb-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-card-border" />
              <span className="text-xs uppercase tracking-[0.18em] text-text-muted">
                or continue with
              </span>
              <div className="h-px flex-1 bg-card-border" />
            </div>

            <Button
              type="button"
              variant="secondary"
              size="lg"
              fullWidth
              disabled
              className="justify-center opacity-60"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Google (coming soon)
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function LoginPage() {

  // logout logic
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/logout`, {
        method: 'GET',
        credentials: "include",
        headers: { 'Content-Type': 'application/json' },
      });

      if (res.ok) {
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          const data = await res.json();
          const redirectUrl = data?.url;
          if (redirectUrl) {
            // navigate the browser to Keycloak logout (may be external)
            window.location.href = redirectUrl;
            return;
          }
        }
        router.replace('/');
      } else {
        console.error('Authentication failed:', await res.text());
      }

    } catch (err) {
      console.error('Error during authentication:', err);
    }
  };

  return (
    <Suspense
      fallback={
        <div className="ui-auth-shell">
          <div className="ui-auth-card h-[36rem] animate-pulse" />
        </div>
      }
    >
      <LoginForm />

      {/* just for testing  */}
      <div>
        <a href={`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/login`} className="btn p-2">
          Sign in with Keycloak backend
        </a>

        <button onClick={handleLogout} className="btn">
          Logout (backend)
        </button>

      </div>
    </Suspense>
  );
}
