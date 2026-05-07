import { Suspense } from 'react';
import { Card } from '@/components/ui/Card';

function ShieldIcon() {
  return (
    <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3l7 3v5c0 4.4-2.8 8.4-7 10-4.2-1.6-7-5.6-7-10V6l7-3z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-5" />
    </svg>
  );
}

function KeycloakLoginPanel() {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'https://api.medipulse.life';

  return (
    <div className="ui-auth-shell">
      <Card className="ui-auth-card w-full" padding="lg">
        <div className="ui-auth-header">
          <div className="ui-auth-badge">
            <ShieldIcon />
          </div>

          <div className="space-y-2">
            <p className="font-heading text-xl tracking-tight text-navy">MediPulse</p>
            <div className="space-y-1">
              <h1 className="text-3xl font-heading font-bold tracking-tight text-text-primary sm:text-4xl">
                Secure Sign In
              </h1>
              <p className="mx-auto max-w-md text-sm leading-6 text-text-secondary sm:text-base">
                Continue through the MediPulse identity service to access your clinical workspace.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-5">
          <div className="ui-auth-note space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-normal" aria-hidden="true" />
              <div>
                <p className="font-semibold text-text-primary">One account for every role</p>
                <p className="mt-1 leading-6 text-text-secondary">
                  Doctors, patients, and administrators sign in through Keycloak. Registration and password recovery are handled there too.
                </p>
              </div>
            </div>
          </div>

          <a
            href={`${backendUrl}/api/auth/login`}
            className="ui-button-base ui-button-primary flex min-h-12 w-full items-center justify-center rounded-xl px-6 text-base"
          >
            Continue to MediPulse Sign-In
          </a>

          <p className="text-center text-xs leading-5 text-text-muted">
            You will be redirected to the secure MediPulse login page and returned here automatically.
          </p>
        </div>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="ui-auth-shell">
          <div className="ui-auth-card h-[22rem] animate-pulse" />
        </div>
      }
    >
      <KeycloakLoginPanel />
    </Suspense>
  );
}
