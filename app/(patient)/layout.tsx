import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Patient Portal — D3 Healthcare',
};

export default function PatientGroupLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
