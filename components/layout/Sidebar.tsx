/**
 * Sidebar Component - MediPulse Design System
 * Role-based navigation sidebar with responsive behavior
 * Desktop: Collapsible | Mobile: Hamburger slide-in
 */

"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { LiveIndicator } from "@/components/layout/LiveIndicator";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useSocketStore } from "@/lib/stores/socketStore";
import { SidebarHexCanvas } from "@/components/layout/SidebarHexCanvas";
import { useAuthStore } from "@/lib/stores/authStore";
import { getInitials } from "@/lib/utils/getInitials";
import { useAlertStore } from "@/lib/stores/alertStore";
import Image from "next/image";

export interface NavItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

export interface SidebarProps {
  role: 'doctor' | 'patient' | 'admin' | 'h_admin';
  isOpen?: boolean;
  onClose?: () => void;
  onLogout?: () => void;
  userName?: string;
}

// ── Shared icon size ──────────────────────────────────────────────────────────
const IC = "w-[18px] h-[18px] shrink-0";

const icons = {
  dashboard: (
    <svg className={IC} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
      />
    </svg>
  ),
  patients: (
    <svg className={IC} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  ),
  reports: (
    <svg className={IC} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  ),
  settings: (
    <svg className={IC} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  ),
  health: (
    <svg className={IC} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
      />
    </svg>
  ),
  users: (
    <svg className={IC} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  ),
  assignments: (
    <svg className={IC} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
      />
    </svg>
  ),
  devices: (
    <svg className={IC} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18"
      />
    </svg>
  ),
  alerts: (
    <svg className={IC} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
      />
    </svg>
  ),
  auditLogs: (
    <svg className={IC} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  ),
};

export const roleNavigation: Record<'doctor' | 'patient' | 'admin' | 'h_admin', NavItem[]> = {
  doctor: [
    { label: "Dashboard", href: "/doctor/dashboard", icon: icons.dashboard },
    { label: "Patients", href: "/doctor/patients", icon: icons.patients },
    { label: "Reports", href: "/doctor/reports", icon: icons.reports },
    { label: "Settings", href: "/doctor/settings", icon: icons.settings },
  ],
  patient: [
    { label: "Dashboard", href: "/patient/dashboard", icon: icons.dashboard },
    { label: "My Health", href: "/patient/my-health", icon: icons.health },
    { label: "Settings", href: "/patient/settings", icon: icons.settings },
  ],
  admin: [
    { label: "Dashboard", href: "/admin/dashboard", icon: icons.dashboard },
    { label: "Users", href: "/admin/users", icon: icons.users },
    {
      label: "Assignments",
      href: "/admin/assignments",
      icon: icons.assignments,
    },
    { label: "Devices", href: "/admin/devices", icon: icons.devices },
    { label: "Settings", href: "/admin/settings", icon: icons.settings },
    { label: "Audit Logs", href: "/admin/audit-logs", icon: icons.auditLogs },
  ],
  h_admin: [
    {
      label: "Dashboard",
      href: "/h-admin/dashboard",
      icon: icons.dashboard,
    },
    { label: "Doctors", href: "/h-admin/doctors", icon: icons.users },
    {
      label: "Patients",
      href: "/h-admin/patients",
      icon: icons.patients,
    },
    {
      label: "Assignments",
      href: "/h-admin/assignments",
      icon: icons.assignments,
    },
    { label: "Devices", href: "/h-admin/devices", icon: icons.devices },
    { label: "Alerts", href: "/h-admin/alerts", icon: icons.alerts },
    {
      label: "Settings",
      href: "/h-admin/settings",
      icon: icons.settings,
    },
  ],
};

export const Sidebar: React.FC<SidebarProps> = (props) => {
  const { role, onClose, onLogout, userName } = props;
  const pathname = usePathname();
  const navItems = roleNavigation[role];
  const { isConnected } = useSocketStore();
  const { user } = useAuthStore();
  const displayAvatar = user?.avatar;
  const unacknowledgedCount = useAlertStore((s) => s.unacknowledgedCount);
  const [collapsed, setCollapsed] = React.useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("sidebar-collapsed") === "true";
  });

  const toggleCollapsed = (val: boolean) => {
    setCollapsed(val);
    localStorage.setItem("sidebar-collapsed", String(val));
  };

  return (
    <aside
      className={cn(
        "hidden lg:flex flex-col sticky top-0 h-screen shrink-0 ui-shell-sidebar relative overflow-hidden transition-[width] duration-300",
        collapsed ? "w-[60px]" : "w-64",
      )}
    >
      {/* Polygonal mesh animation — only when expanded */}
      {!collapsed && <SidebarHexCanvas />}
      {/* Decorative healthcare background pattern (hidden) */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden hidden"
        aria-hidden="true"
      >
        <svg
          className="absolute inset-0 w-full h-full hidden"
          viewBox="0 0 256 700"
          preserveAspectRatio="xMidYMax meet"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* ── TOP BUBBLES ── large overlapping circles bleeding off corners */}
          {/* Main big bubble — top right bleeds off edge */}
          <circle
            cx="272"
            cy="-18"
            r="100"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.18"
          />
          {/* Second bubble overlapping, slightly inset */}
          <circle
            cx="240"
            cy="30"
            r="72"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.14"
          />
          {/* Accent bubble — darker, smaller, nestled inside */}
          <circle
            cx="252"
            cy="-4"
            r="48"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.08"
          />
          {/* Small satellite bubble — top right cluster */}
          <circle
            cx="196"
            cy="18"
            r="22"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.20"
          />
          <circle
            cx="212"
            cy="58"
            r="14"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.09"
          />
          {/* Left side small bubble — top */}
          <circle
            cx="-14"
            cy="72"
            r="42"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.10"
          />
          <circle
            cx="8"
            cy="44"
            r="20"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.12"
          />

          {/* Top-right cross accent */}
          <rect
            x="172"
            y="82"
            width="3"
            height="18"
            rx="1.5"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.30"
          />
          <rect
            x="164.5"
            y="89.5"
            width="18"
            height="3"
            rx="1.5"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.30"
          />

          {/* ── MIDDLE FLOATING BUBBLES ── fills the empty space in the nav area */}
          {/* Right side mid — large soft bubble */}
          <circle
            cx="248"
            cy="330"
            r="58"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.10"
          />
          <circle
            cx="260"
            cy="360"
            r="36"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.06"
          />
          {/* Left side mid */}
          <circle
            cx="-12"
            cy="290"
            r="50"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.09"
          />
          <circle
            cx="10"
            cy="320"
            r="28"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.06"
          />
          {/* Small scattered mid bubbles */}
          <circle
            cx="200"
            cy="240"
            r="18"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.13"
          />
          <circle
            cx="38"
            cy="420"
            r="22"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.11"
          />
          <circle
            cx="220"
            cy="450"
            r="14"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.07"
          />
          <circle
            cx="70"
            cy="490"
            r="10"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.14"
          />
          <circle
            cx="190"
            cy="500"
            r="8"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.08"
          />
          {/* Tiny accent dots */}
          <circle
            cx="148"
            cy="270"
            r="5"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.20"
          />
          <circle
            cx="108"
            cy="390"
            r="4"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.12"
          />
          <circle
            cx="166"
            cy="460"
            r="5"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.16"
          />
          <circle
            cx="44"
            cy="560"
            r="6"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.13"
          />

          {/* Small cross — lower left of middle zone */}
          <rect
            x="22"
            y="460"
            width="2.5"
            height="14"
            rx="1.25"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.28"
          />
          <rect
            x="15.75"
            y="466.75"
            width="14"
            height="2.5"
            rx="1.25"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.28"
          />

          {/* ── BOTTOM WAVE LAYERS ── */}
          {/* Back wave */}
          <path
            d="M-10,640 C20,610 60,590 100,600 C140,610 160,580 200,572 C230,566 250,575 270,570 L270,710 L-10,710 Z"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.22"
          />
          {/* Mid wave */}
          <path
            d="M-10,658 C30,638 70,622 110,630 C150,638 175,615 215,610 C238,606 255,615 270,612 L270,710 L-10,710 Z"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.30"
          />
          {/* Front wave */}
          <path
            d="M-10,675 C25,660 65,648 105,655 C145,662 172,644 210,640 C235,637 255,644 270,641 L270,710 L-10,710 Z"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.13"
          />
          {/* Dot texture on wave area */}
          <circle
            cx="48"
            cy="668"
            r="1.8"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.18"
          />
          <circle
            cx="62"
            cy="674"
            r="1.8"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.14"
          />
          <circle
            cx="76"
            cy="666"
            r="1.8"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.18"
          />
          <circle
            cx="90"
            cy="672"
            r="1.8"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.14"
          />
          <circle
            cx="104"
            cy="664"
            r="1.8"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.18"
          />
          <circle
            cx="118"
            cy="670"
            r="1.8"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.14"
          />
          <circle
            cx="132"
            cy="663"
            r="1.8"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.18"
          />
          <circle
            cx="146"
            cy="669"
            r="1.8"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.14"
          />
          <circle
            cx="160"
            cy="661"
            r="1.8"
            fill="var(--color-decorative-navy)"
            fillOpacity="0.18"
          />
          <circle
            cx="55"
            cy="680"
            r="1.5"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.28"
          />
          <circle
            cx="83"
            cy="682"
            r="1.5"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.22"
          />
          <circle
            cx="111"
            cy="679"
            r="1.5"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.28"
          />
          <circle
            cx="139"
            cy="681"
            r="1.5"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.22"
          />
          <circle
            cx="167"
            cy="678"
            r="1.5"
            fill="var(--color-decorative-sky)"
            fillOpacity="0.28"
          />
        </svg>
      </div>
      {/* Header */}
      <div
        className={cn(
          "relative z-10 flex items-center border-b border-card-border py-4",
          collapsed ? "justify-center px-0" : "justify-between px-4",
        )}
      >
        {/* Logo — when collapsed, hovering swaps to open-sidebar icon */}
        {collapsed ? (
          <button
            type="button"
            onClick={() => toggleCollapsed(false)}
            aria-label="Open sidebar"
            className="group relative w-9 h-9 rounded-xl shrink-0 shadow-xs overflow-hidden"
          >
            {/* ── TOP BUBBLES ── large overlapping circles bleeding off corners */}
            {/* Main big bubble — top right bleeds off edge */}
            <circle cx="272" cy="-18" r="100" fill="var(--color-decorative-sky)" fillOpacity="0.18" />
            {/* Second bubble overlapping, slightly inset */}
            <circle cx="240" cy="30" r="72" fill="var(--color-decorative-sky)" fillOpacity="0.14" />
            {/* Accent bubble — darker, smaller, nestled inside */}
            <circle cx="252" cy="-4" r="48" fill="var(--color-decorative-navy)" fillOpacity="0.08" />
            {/* Small satellite bubble — top right cluster */}
            <circle cx="196" cy="18" r="22" fill="var(--color-decorative-sky)" fillOpacity="0.20" />
            <circle cx="212" cy="58" r="14" fill="var(--color-decorative-navy)" fillOpacity="0.09" />
            {/* Left side small bubble — top */}
            <circle cx="-14" cy="72" r="42" fill="var(--color-decorative-sky)" fillOpacity="0.10" />
            <circle cx="8" cy="44" r="20" fill="var(--color-decorative-sky)" fillOpacity="0.12" />

            {/* Top-right cross accent */}
            <rect x="172" y="82" width="3" height="18" rx="1.5" fill="var(--color-decorative-navy)" fillOpacity="0.30" />
            <rect x="164.5" y="89.5" width="18" height="3" rx="1.5" fill="var(--color-decorative-navy)" fillOpacity="0.30" />

            {/* ── MIDDLE FLOATING BUBBLES ── fills the empty space in the nav area */}
            {/* Right side mid — large soft bubble */}
            <circle cx="248" cy="330" r="58" fill="var(--color-decorative-sky)" fillOpacity="0.10" />
            <circle cx="260" cy="360" r="36" fill="var(--color-decorative-navy)" fillOpacity="0.06" />
            {/* Left side mid */}
            <circle cx="-12" cy="290" r="50" fill="var(--color-decorative-sky)" fillOpacity="0.09" />
            <circle cx="10" cy="320" r="28" fill="var(--color-decorative-navy)" fillOpacity="0.06" />
            {/* Small scattered mid bubbles */}
            <circle cx="200" cy="240" r="18" fill="var(--color-decorative-sky)" fillOpacity="0.13" />
            <circle cx="38" cy="420" r="22" fill="var(--color-decorative-sky)" fillOpacity="0.11" />
            <circle cx="220" cy="450" r="14" fill="var(--color-decorative-navy)" fillOpacity="0.07" />
            <circle cx="70" cy="490" r="10" fill="var(--color-decorative-sky)" fillOpacity="0.14" />
            <circle cx="190" cy="500" r="8"  fill="var(--color-decorative-navy)" fillOpacity="0.08" />
            {/* Tiny accent dots */}
            <circle cx="148" cy="270" r="5"  fill="var(--color-decorative-sky)" fillOpacity="0.20" />
            <circle cx="108" cy="390" r="4"  fill="var(--color-decorative-navy)" fillOpacity="0.12" />
            <circle cx="166" cy="460" r="5"  fill="var(--color-decorative-sky)" fillOpacity="0.16" />
            <circle cx="44"  cy="560" r="6"  fill="var(--color-decorative-sky)" fillOpacity="0.13" />

            {/* Small cross — lower left of middle zone */}
            <rect x="22" y="460" width="2.5" height="14" rx="1.25" fill="var(--color-decorative-sky)" fillOpacity="0.28" />
            <rect x="15.75" y="466.75" width="14" height="2.5" rx="1.25" fill="var(--color-decorative-sky)" fillOpacity="0.28" />

            {/* ── BOTTOM WAVE LAYERS ── */}
            {/* Back wave */}
            <path
              d="M-10,640 C20,610 60,590 100,600 C140,610 160,580 200,572 C230,566 250,575 270,570 L270,710 L-10,710 Z"
              fill="var(--color-decorative-sky)"
              fillOpacity="0.22"
            />
            {/* Mid wave */}
            <path
              d="M-10,658 C30,638 70,622 110,630 C150,638 175,615 215,610 C238,606 255,615 270,612 L270,710 L-10,710 Z"
              fill="var(--color-decorative-sky)"
              fillOpacity="0.30"
            />
            {/* Front wave */}
            <path
              d="M-10,675 C25,660 65,648 105,655 C145,662 172,644 210,640 C235,637 255,644 270,641 L270,710 L-10,710 Z"
              fill="var(--color-decorative-navy)"
              fillOpacity="0.13"
            />
            {/* Dot texture on wave area */}
            <circle cx="48"  cy="668" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.18" />
            <circle cx="62"  cy="674" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.14" />
            <circle cx="76"  cy="666" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.18" />
            <circle cx="90"  cy="672" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.14" />
            <circle cx="104" cy="664" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.18" />
            <circle cx="118" cy="670" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.14" />
            <circle cx="132" cy="663" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.18" />
            <circle cx="146" cy="669" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.14" />
            <circle cx="160" cy="661" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.18" />
            <circle cx="55"  cy="680" r="1.5" fill="var(--color-decorative-sky)" fillOpacity="0.28" />
            <circle cx="83"  cy="682" r="1.5" fill="var(--color-decorative-sky)" fillOpacity="0.22" />
            <circle cx="111" cy="679" r="1.5" fill="var(--color-decorative-sky)" fillOpacity="0.28" />
            <circle cx="139" cy="681" r="1.5" fill="var(--color-decorative-sky)" fillOpacity="0.22" />
            <circle cx="167" cy="678" r="1.5" fill="var(--color-decorative-sky)" fillOpacity="0.28" />
          </svg>
        </div>
        {/* Header */}
        <div className={cn(
          'relative z-10 flex items-center border-b border-card-border py-4',
          collapsed ? 'justify-center px-0' : 'justify-between px-4'
        )}>
          {/* Logo — when collapsed, hovering swaps to open-sidebar icon */}
          {collapsed ? (
            <button
              type="button"
              onClick={() => toggleCollapsed(false)}
              aria-label="Open sidebar"
              className="group relative w-9 h-9 rounded-xl shrink-0 shadow-xs overflow-hidden"
            >
              {/* Default: brand logo */}
              <span className="absolute inset-0 flex items-center justify-center rounded-xl sidebar-logo-bg transition-opacity duration-150 group-hover:opacity-0">
                <svg className="w-5 h-5 text-on-brand" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20 6h-2.18c.07-.44.18-.88.18-1.25C18 3.12 16.88 2 15.5 2c-.74 0-1.39.28-1.84.7L12 4.34 10.34 2.7C9.89 2.28 9.24 2 8.5 2 7.12 2 6 3.12 6 4.5c0 .37.11.81.18 1.25H4c-1.1 0-2 .9-2 2v3c0 .55.45 1 1 1h17c.55 0 1-.45 1-1V8c0-1.1-.9-2-2-2z"/>
                  <path d="M11 13H4v6c0 1.1.9 2 2 2h5v-8zm9 0h-7v8h5c1.1 0 2-.9 2-2v-6z"/>
                </svg>
              </span>
              {/* Hover: open-sidebar icon */}
              <span className="absolute inset-0 flex items-center justify-center rounded-xl sidebar-logo-bg opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                <svg className="w-5 h-5 text-on-brand" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v18" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 9l3 3-3 3" />
                </svg>
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl sidebar-logo-bg flex items-center justify-center shrink-0 shadow-xs">
                <svg className="w-5 h-5 text-on-brand" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20 6h-2.18c.07-.44.18-.88.18-1.25C18 3.12 16.88 2 15.5 2c-.74 0-1.39.28-1.84.7L12 4.34 10.34 2.7C9.89 2.28 9.24 2 8.5 2 7.12 2 6 3.12 6 4.5c0 .37.11.81.18 1.25H4c-1.1 0-2 .9-2 2v3c0 .55.45 1 1 1h17c.55 0 1-.45 1-1V8c0-1.1-.9-2-2-2z"/>
                  <path d="M11 13H4v6c0 1.1.9 2 2 2h5v-8zm9 0h-7v8h5c1.1 0 2-.9 2-2v-6z"/>
                </svg>
              </div>
              <span className="font-heading font-semibold text-text-primary text-lg">MediPulse</span>
            </div>
          )}

          {/* Close-sidebar button — only when expanded */}
          {!collapsed && (
            <button
              type="button"
              onClick={() => toggleCollapsed(true)}
              aria-label="Close sidebar"
              title="Close sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary ui-focus-ring"
            >
              <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v18" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 9l-3 3 3 3" />
              </svg>
            </span>
            {/* Hover: open-sidebar icon */}
            <span className="absolute inset-0 flex items-center justify-center rounded-xl sidebar-logo-bg opacity-0 transition-opacity duration-150 group-hover:opacity-100">
              <svg
                className="w-5 h-5 text-on-brand"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 3v18"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 9l3 3-3 3"
                />
              </svg>
            </span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl sidebar-logo-bg flex items-center justify-center shrink-0 shadow-xs">
              <svg
                className="w-5 h-5 text-on-brand"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M20 6h-2.18c.07-.44.18-.88.18-1.25C18 3.12 16.88 2 15.5 2c-.74 0-1.39.28-1.84.7L12 4.34 10.34 2.7C9.89 2.28 9.24 2 8.5 2 7.12 2 6 3.12 6 4.5c0 .37.11.81.18 1.25H4c-1.1 0-2 .9-2 2v3c0 .55.45 1 1 1h17c.55 0 1-.45 1-1V8c0-1.1-.9-2-2-2z" />
                <path d="M11 13H4v6c0 1.1.9 2 2 2h5v-8zm9 0h-7v8h5c1.1 0 2-.9 2-2v-6z" />
              </svg>
            </div>
            <span className="font-heading font-semibold text-text-primary text-lg">
              MediCare
            </span>
          </div>
        )}

        {/* Close-sidebar button — only when expanded */}
        {!collapsed && (
          <button
            type="button"
            onClick={() => toggleCollapsed(true)}
            aria-label="Close sidebar"
            title="Close sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary ui-focus-ring"
          >
            <svg
              className="w-[18px] h-[18px]"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v18" />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 9l-3 3 3 3"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav
        className={cn(
          "relative z-10 flex-1 overflow-y-auto space-y-1.5",
          collapsed ? "p-2" : "p-4",
        )}
      >
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          // Live unacknowledged count badge on Dashboard for doctors
          const liveBadge =
            role === "doctor" &&
            item.href === "/doctor/dashboard" &&
            unacknowledgedCount > 0
              ? unacknowledgedCount
              : (item.badge ?? null);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              aria-current={isActive ? "page" : undefined}
              title={collapsed ? item.label : undefined}
              className={cn(
                "ui-nav-item ui-focus-ring group relative",
                collapsed && "justify-center px-0",
                isActive && "ui-nav-item-active font-medium",
                !isActive && "text-text-secondary",
              )}
            >
              {item.icon && (
                <span
                  className={cn(
                    "shrink-0 relative",
                    isActive && "text-text-primary",
                  )}
                >
                  {item.icon}
                  {collapsed && liveBadge ? (
                    <span className="absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center rounded-full bg-critical text-on-critical text-[10px] font-bold leading-none">
                      {Number(liveBadge) > 9 ? "9+" : liveBadge}
                    </span>
                  ) : null}
                </span>
              )}
              {!collapsed && <span className="flex-1">{item.label}</span>}
              {!collapsed && liveBadge ? (
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-critical text-on-critical shadow-xs">
                  {liveBadge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div
        className={cn(
          "relative z-10 border-t border-card-border",
          collapsed ? "p-2 space-y-2" : "p-3 space-y-2",
        )}
      >
        {collapsed ? (
          /* ── Collapsed footer: stacked icon buttons ── */
          <>
            {/* Theme toggle — icon only */}
            <ThemeToggle
              variant="icon"
              className="w-full flex justify-center rounded-xl border border-card-border bg-surface/70 py-2.5 hover:bg-surface-muted"
            />

            {/* Live indicator — dot only */}
            <div
              className="flex items-center justify-center py-2.5 rounded-xl border border-card-border bg-surface/70"
              title={isConnected ? "Connected" : "Disconnected"}
            >
              <div className="relative flex items-center justify-center">
                <div
                  className={cn(
                    "w-2.5 h-2.5 rounded-full",
                    isConnected ? "bg-normal" : "bg-slate",
                  )}
                />
                {isConnected && (
                  <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-normal animate-ping opacity-75" />
                )}
              </div>
            </div>

            {/* Avatar — icon only */}
            {userName && (
              <div
                className="flex items-center justify-center py-1"
                title={userName}
              >
                <div className="w-9 h-9 rounded-full bg-surface-muted flex items-center justify-center shrink-0 overflow-hidden border border-card-border">
                  {displayAvatar ? (
                    <Image
                      src={displayAvatar}
                      alt={userName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-navy font-bold text-sm">
                      {getInitials(userName)}
                    </span>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          /* ── Expanded footer: full layout ── */
          <>
            {/* User info card */}
            {userName && (
              <div className="flex items-center gap-3 px-3 py-3 rounded-xl border border-card-border bg-surface/70 backdrop-blur-sm shadow-xs">
                <div className="w-9 h-9 rounded-full bg-surface-muted flex items-center justify-center shrink-0 overflow-hidden">
                  {displayAvatar ? (
                    <Image
                      src={displayAvatar}
                      alt={userName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-navy font-bold text-sm">
                      {getInitials(userName)}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-text-primary truncate">
                    {userName}
                  </p>
                  <p className="text-xs text-text-muted capitalize">{role}</p>
                </div>
              </div>
            )}

              {/* Logout */}
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="ui-button-base ui-button-outline ui-focus-ring w-full justify-center gap-2.5 text-critical hover:text-critical hover:bg-critical/10"
                >
                  Logout
                </button>
              )}
            </>
          )}
        </div>
      </aside>
  );
};

Sidebar.displayName = "Sidebar";
