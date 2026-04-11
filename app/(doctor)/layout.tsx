import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Doctor Portal — D3 Healthcare',
};

export default function DoctorGroupLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
