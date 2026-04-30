'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { PublicNavBar } from './PublicNavBar';

function AuthNavWrapperInner() {
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab');
  const activePage = tab === 'signup' ? 'signup' : 'login';

  return <PublicNavBar activePage={activePage} />;
}

export function AuthNavWrapper() {
  return (
    <Suspense fallback={<PublicNavBar activePage="login" />}>
      <AuthNavWrapperInner />
    </Suspense>
  );
}
