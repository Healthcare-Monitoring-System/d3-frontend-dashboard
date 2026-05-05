"use client";

import { useEffect, Suspense, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

function CallbackHandler() {
    const searchParams = useSearchParams();
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const router = useRouter();
    const submittedRef = useRef(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!code || submittedRef.current) return;
        submittedRef.current = true;

        (async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/callback`, {
                    method: 'POST',
                    credentials: "include",
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ code, state }),
                });
                if (res.ok) {
                    router.replace('/');
                } else {
                    const text = await res.text();
                    setError(text);
                    console.error('Authentication failed:', text);
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Error during authentication');
                console.error('Error during authentication:', err);
            }
        })();
    }, [code, state, router]);

    return (
        <main style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
            <h1>Processing sign-in…</h1>
            {code ? (
                <p>Code found. Completing sign-in...</p>
            ) : (
                <p>No code found in the URL query.</p>
            )}
            {error ? <pre style={{ color: 'crimson', whiteSpace: 'pre-wrap' }}>{error}</pre> : null}
        </main>
    );
}

export default function AuthPage() {
    return (
        <Suspense fallback={
            <main style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
                <h1>Processing…</h1>
            </main>
        }>
            <CallbackHandler />
        </Suspense>
    );
}
