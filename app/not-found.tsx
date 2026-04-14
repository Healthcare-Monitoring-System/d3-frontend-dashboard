import Link from 'next/link';

/**
 * Global 404 Page - D3 Healthcare
 */

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--background)' }}>
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 rounded-full bg-warning-bg flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 className="text-6xl font-heading font-bold text-text-primary mb-2">404</h1>
        <h2 className="text-xl font-heading font-semibold text-text-secondary mb-2">
          Page Not Found
        </h2>
        <p className="text-text-muted mb-6">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/login"
          className="inline-block px-8 py-3 rounded-xl bg-navy text-on-brand font-semibold hover:bg-navy-light transition-colors focus:outline-none focus:ring-2 focus:ring-sky focus:ring-offset-2"
        >
          Go to Home
        </Link>
      </div>
    </div>
  );
}
