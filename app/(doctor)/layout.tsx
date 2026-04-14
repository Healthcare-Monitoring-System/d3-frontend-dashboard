import type { Metadata } from 'next';
import { SocketProvider } from '@/components/providers/SocketProvider';

export const metadata: Metadata = {
  title: 'Doctor Portal — D3 Healthcare',
};

export default function DoctorGroupLayout({ children }: { children: React.ReactNode }) {
  return <SocketProvider>{children}</SocketProvider>;
}
