"use client";

/**
 * RoleLayout — client guard wrapper.
 * Verifies the user is authenticated and has the correct role.
 * Redirects to /login if not authenticated, or to own dashboard if wrong role.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";
import { ROLE_HOME } from "@/lib/utils/constants";

interface RoleLayoutProps {
  allowedRole: "doctor" | "patient" | "admin" | "hospital_admin";
  children: React.ReactNode;
}

export function RoleLayout({ allowedRole, children }: RoleLayoutProps) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (!isAuthenticated || !user) {
      router.replace("/login");
      return;
    }
    if (user.role !== allowedRole) {
      router.replace(ROLE_HOME[user.role] ?? "/login");
    }
  }, [mounted, isAuthenticated, user, allowedRole, router]);

  if (!mounted || !isAuthenticated || !user || user.role !== allowedRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-bg">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-normal animate-ping" />
          <span className="text-text-muted text-sm">Loading…</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
