/**
 * TopBar Component - MediCare Design System
 * Mobile-only top bar with dropdown navigation menu
 */

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { roleNavigation } from "@/components/layout/Sidebar";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { LiveIndicator } from "@/components/layout/LiveIndicator";
import { useSocketStore } from "@/lib/stores/socketStore";

export interface TopBarProps {
  title?: string;
  role: "doctor" | "patient" | "admin" | "hospital_admin";
  userName?: string;
  onLogout?: () => void;
  className?: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  role,
  userName,
  onLogout,
  className,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { isConnected } = useSocketStore();
  const navItems = roleNavigation[role];

  return (
    <>
      {/* Backdrop to close menu on outside click */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-20 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className={cn("lg:hidden sticky top-0 z-30", className)}>
        {/* Top bar row */}
        <div className="ui-shell-topbar flex items-center justify-between px-4 h-14">
          {/* Hamburger / Close toggle */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="ui-button-ghost ui-focus-ring p-2 -ml-2 rounded-lg"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? (
              <svg
                className="w-6 h-6 text-text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6 text-text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>

          {/* Logo & Title */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-linear-to-br from-navy to-sky flex items-center justify-center shadow-xs">
              <svg
                className="w-5 h-5 text-on-brand"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M20 6h-2.18c.07-.44.18-.88.18-1.25C18 3.12 16.88 2 15.5 2c-.74 0-1.39.28-1.84.7L12 4.34 10.34 2.7C9.89 2.28 9.24 2 8.5 2 7.12 2 6 3.12 6 4.5c0 .37.11.81.18 1.25H4c-1.1 0-2 .9-2 2v3c0 .55.45 1 1 1h17c.55 0 1-.45 1-1V8c0-1.1-.9-2-2-2z" />
                <path d="M11 13H4v6c0 1.1.9 2 2 2h5v-8zm9 0h-7v8h5c1.1 0 2-.9 2-2v-6z" />
              </svg>
            </div>
            {title && (
              <span className="font-heading font-semibold text-text-primary text-sm tracking-tight">
                {title}
              </span>
            )}
          </div>

          {/* Spacer */}
          <div className="w-10" />
        </div>

        {/* Dropdown navigation menu */}
        {menuOpen && (
          <div className="ui-shell-topbar border-b shadow-md">
            {/* Nav links */}
            <nav className="p-3 space-y-1.5">
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "ui-nav-item ui-focus-ring",
                      isActive && "ui-nav-item-active font-medium",
                      !isActive && "text-text-secondary",
                    )}
                  >
                    <span className={cn("shrink-0", isActive && "text-navy")}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-critical text-on-critical shadow-xs">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Footer: user info, theme, live, logout */}
            <div className="p-3 border-t border-card-border space-y-2">
              <div className="flex items-center justify-between">
                {userName && (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-surface-muted flex items-center justify-center shrink-0">
                      <span className="text-navy font-bold text-xs">
                        {userName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-text-primary">
                        {userName}
                      </p>
                      <p className="text-xs text-text-muted capitalize">
                        {role}
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <ThemeToggle variant="icon" />
                  <LiveIndicator isConnected={isConnected} />
                </div>
              </div>

              {onLogout && (
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="ui-button-base ui-button-outline ui-focus-ring w-full justify-center gap-2 text-critical hover:text-critical hover:bg-critical/10"
                >
                  <svg
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  Logout
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

TopBar.displayName = "TopBar";
