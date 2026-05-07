import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Panel — MediPulse',
};

export default function AdminGroupLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
