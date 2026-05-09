"use client";

import { buildLoginPageHref } from '@/lib/auth/login';

export function AuthNavButtons() {
  return (
    <a
      href={buildLoginPageHref('/admin/dashboard')}
      className="ui-button-base ui-button-primary min-h-9 px-4 text-sm"
    >
      Sign In
    </a>
  );
}
