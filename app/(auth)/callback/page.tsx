"use client";

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

export default function AuthPage() {
  const searchParams = useSearchParams();
  const code = searchParams.get('code');

  useEffect(() => {
    if (code) {
      fetch(`${process.env.NEXT_PUBLIC_KEYCLOAK_URL}/api/auth/callback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })
        .then((res) => {
          if (res.ok) {
            console.log('Authentication successful!');
            // Optionally redirect to dashboard or home page
            window.location.href = '/';
          } else {
            console.error('Authentication failed');
          }
        })
        .catch((err) => {
          console.error('Error during authentication:', err);
        });
    }
  }, [code]);

  return (

    // Change this to load screen or something else instead of just showing the code in the URL
    <main style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>URL Parameter Tracker</h1>
      {code ? (
        <p>Code found: <strong>{code}</strong> (check console)</p>
      ) : (
        <p>No code found in the URL query.</p>
      )}
    </main>
  );
}
