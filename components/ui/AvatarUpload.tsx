"use client";

import React, { useRef } from "react";
import { getInitials } from "@/lib/utils/getInitials";
import Image from "next/image";

const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

interface AvatarUploadProps {
  /** Current avatar — a base64 data URL, a URL string, or undefined (shows initials) */
  value?: string;
  /** Name used to generate initials fallback */
  name: string;
  /**
   * Called when the user picks a new image (data URL) or removes the photo (undefined).
   * The parent decides when to persist — typically on "Save Changes".
   */
  onChange: (dataUrl: string | undefined) => void;
}

/**
 * AvatarUpload
 * Displays a round-rect avatar (image or initials fallback).
 * Clicking the avatar or the "Upload Photo" button opens the OS file picker.
 * File is validated (image only, max 2 MB) and converted to a base64 data URL.
 *
 * Wiring to the real API:
 *   Replace `mockUpdateProfile` calls in settings pages with:
 *   fetch(`/api/users/${userId}`, { method: 'PATCH', body: JSON.stringify({ avatar: dataUrl }) })
 *   or multipart/form-data if the backend expects a file upload.
 */
export function AvatarUpload({ value, name, onChange }: AvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      // Simple inline validation — no external deps
      window.alert("Please select an image file (JPG, PNG, WebP, etc.).");
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      window.alert("Image must be smaller than 2 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onChange(reader.result);
    };
    reader.readAsDataURL(file);

    // Reset so the same file can be re-selected after removal
    e.target.value = "";
  };

  return (
    <div className="flex items-center gap-5">
      {/* Clickable avatar preview */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-linear-to-br from-navy to-sky-dark shadow-md transition-opacity hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-sky focus:ring-offset-2"
        aria-label="Change profile photo"
      >
        {value ? (
          <Image
            src={value}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-xl font-bold text-on-brand">
            {getInitials(name)}
          </span>
        )}
        {/* Camera-icon hover overlay */}
        <span
          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100"
          aria-hidden="true"
        >
          <svg
            className="h-6 w-6 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
        </span>
      </button>

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
        aria-hidden="true"
        tabIndex={-1}
      />

      {/* Text + action buttons */}
      <div className="space-y-1.5">
        <p className="text-sm font-medium text-text-primary">Profile Photo</p>
        <p className="text-xs text-text-muted">JPG, PNG, or WebP · max 2 MB</p>
        <div className="flex flex-wrap gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="rounded-lg border border-card-border bg-surface-muted/40 px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-muted"
          >
            {value ? "Change Photo" : "Upload Photo"}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange(undefined)}
              className="rounded-lg border border-card-border px-3 py-1.5 text-xs font-medium text-critical transition-colors hover:bg-critical-bg/10"
            >
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
