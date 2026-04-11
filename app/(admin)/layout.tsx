import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Panel — D3 Healthcare',
};

export default function AdminGroupLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
