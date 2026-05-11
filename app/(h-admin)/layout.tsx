import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Hospital Admin — MediPulse',
};

export default function HAdminGroupLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
