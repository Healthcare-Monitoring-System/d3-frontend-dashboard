"use client";

import { useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

function CallbackHandler() {
    const searchParams = useSearchParams();
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const router = useRouter();

    useEffect(() => {
        if (!code) return;

        (async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/callback`, {
                    method: 'POST',
                    credentials: "include",
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ code, state }),
                });
                if (res.ok) {
                    const data = await res.json();
                    
                    const { useAuthStore } = await import('@/lib/stores/authStore');
                    useAuthStore.setState({
                        user: {
                            id: data.session_id || 'unknown',
                            name: data.name || data.preferred_username || 'User',
                            email: data.email || '',
                            role: data.role || 'patient',
                        },
                        token: data.session_id,
                        isAuthenticated: true,
                    });
                    
                    router.replace('/');
                } else {
                    console.error('Authentication failed:', await res.text());
                }
            } catch (err) {
                console.error('Error during authentication:', err);
            }
        })();
    }, [code, state, router]);

    return (
        <main style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
            <h1>Processing sign-in…</h1>
            {code ? (
                <p>Code found: <strong>{code}</strong></p>
            ) : (
                <p>No code found in the URL query.</p>
            )}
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
