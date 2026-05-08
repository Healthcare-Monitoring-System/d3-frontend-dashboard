/**
 * UserMenu Component - MediPulse Design System
 * User profile dropdown menu
 */

"use client";

import React from "react";
import { Dropdown, DropdownItem } from "@/components/ui/Dropdown";
import { cn } from "@/lib/utils/cn";
import { getInitials } from "@/lib/utils/getInitials";
import Image from "next/image";

export interface UserMenuProps {
  user: {
    name: string;
    email?: string;
    role: "doctor" | "patient" | "admin" | "hospital_admin";
    avatar?: string;
  };
  onProfileClick?: () => void;
  onSettingsClick?: () => void;
  onLogoutClick?: () => void;
  className?: string;
}

const roleLabels = {
  doctor: "Doctor",
  patient: "Patient",
  admin: "Administrator",
  hospital_admin: "Hospital Admin",
};

const roleColors = {
  doctor: "bg-sky text-text-primary",
  patient: "bg-normal-bg text-normal",
  admin: "bg-navy text-on-brand",
  hospital_admin: "bg-warning-bg text-warning",
};

export const UserMenu: React.FC<UserMenuProps> = ({
  user,
  onProfileClick,
  onSettingsClick,
  onLogoutClick,
  className,
}) => {
  const menuItems: DropdownItem[] = [
    {
      label: "Profile",
      value: "profile",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
      ),
      onClick: onProfileClick,
    },
    {
      label: "Settings",
      value: "settings",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      ),
      onClick: onSettingsClick,
    },
    {
      label: "Logout",
      value: "logout",
      icon: (
        <svg
          className="w-5 h-5"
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
      ),
      onClick: onLogoutClick,
    },
  ];

  const trigger = (
    <button
      className={cn(
        "flex items-center gap-3 p-2 rounded-xl hover:bg-sky-pale transition-colors focus:outline-none focus:ring-2 focus:ring-sky",
        className,
      )}
    >
      {/* Avatar */}
      <div className="relative">
        {user.avatar ? (
          <Image
            src={user.avatar}
            alt={user.name}
            className="w-10 h-10 rounded-full object-cover border-2 border-sky"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-linear-to-br from-navy to-sky flex items-center justify-center text-on-brand font-semibold text-sm border-2 border-sky">
            {getInitials(user.name)}
          </div>
        )}
        <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-normal border-2 border-surface rounded-full" />
      </div>

      {/* User Info */}
      <div className="hidden md:block text-left">
        <div className="font-medium text-sm text-text-primary">{user.name}</div>
        <div className="flex items-center gap-2 mt-0.5">
          <span
            className={cn(
              "px-2 py-0.5 rounded text-xs font-medium",
              roleColors[user.role],
            )}
          >
            {roleLabels[user.role]}
          </span>
        </div>
      </div>

      {/* Chevron */}
      <svg
        className="hidden md:block w-4 h-4 text-text-muted"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 9l-7 7-7-7"
        />
      </svg>
    </button>
  );

  return (
    <Dropdown items={menuItems} trigger={trigger} align="right" width="w-56" />
  );
};

UserMenu.displayName = "UserMenu";
