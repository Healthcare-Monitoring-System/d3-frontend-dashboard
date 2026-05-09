"use client";

import { useEffect } from 'react';

export default function LoginPage() {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'https://api.medipulse.life';

  useEffect(() => {
    const loginUrl = new URL(`${backendUrl}/api/auth/login`);
    loginUrl.searchParams.set('returnTo', `${window.location.origin}/`);
    window.location.replace(loginUrl.toString());
  }, [backendUrl]);

  return null;
}
