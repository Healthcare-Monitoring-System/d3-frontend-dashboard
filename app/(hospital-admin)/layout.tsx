import type { Metadata } from "next";
import { SocketProvider } from "@/components/providers/SocketProvider";

export const metadata: Metadata = {
  title: "Hospital Admin Portal — MediCare",
};

export default function HospitalAdminGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SocketProvider>{children}</SocketProvider>;
}
