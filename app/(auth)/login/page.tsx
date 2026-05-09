import { redirect } from 'next/navigation';

export default function LoginPage() {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'https://api.medipulse.life';

  redirect(`${backendUrl}/api/auth/login`);
}
