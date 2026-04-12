import type { Metadata } from 'next';
import { SocketProvider } from '@/components/providers/SocketProvider';

export const metadata: Metadata = {
  title: 'Admin Panel — D3 Healthcare',
};

export default function AdminGroupLayout({ children }: { children: React.ReactNode }) {
  return <SocketProvider>{children}</SocketProvider>;
}
