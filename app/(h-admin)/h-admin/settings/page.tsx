'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { RoleLayout } from '@/components/layout/RoleLayout';
import { Card, CardFooter, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/notifications/ToastProvider';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { AvatarUpload } from '@/components/ui/AvatarUpload';
import { useAuthStore } from '@/lib/stores/authStore';
import { updateProfile } from '@/lib/api/backend/profileApi';
import { refreshUserIdFromSession } from '@/lib/auth/sessionRefresh';

export default function HAdminSettingsPage() {
  const { user, setUser } = useAuthStore();
  const toast = useToast();

  const [adminFirstName, setAdminFirstName] = useState(user?.firstName ?? user?.name?.split(' ')[0] ?? '');
  const [adminLastName, setAdminLastName]   = useState(user?.lastName ?? user?.name?.split(' ').slice(1).join(' ') ?? '');
  const [adminEmail] = useState(user?.email ?? '');
  const [avatar, setAvatar] = useState<string | undefined>(user?.avatar);

  useEffect(() => {
    if (!user) return;
    setAdminFirstName(user.firstName ?? user.name?.split(' ')[0] ?? '');
    setAdminLastName(user.lastName ?? user.name?.split(' ').slice(1).join(' ') ?? '');
    setAvatar(user.avatar);
  }, [user?.id, user?.name, user?.firstName, user?.lastName, user?.avatar]); // eslint-disable-line react-hooks/exhaustive-deps

  const [isProfileSaving, setIsProfileSaving] = useState(false);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsProfileSaving(true);
    try {
      const resolvedUser = await refreshUserIdFromSession(user);
      await updateProfile(resolvedUser.id, { avatarUrl: avatar ?? null });
      setUser({ ...resolvedUser, avatar: avatar ?? undefined });
      toast.success('Profile saved', 'Your profile was updated successfully.');
    } catch (err: unknown) {
      toast.error('Save failed', err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsProfileSaving(false);
    }
  };

  return (
    <RoleLayout allowedRole="h_admin">
      <DashboardShell title="Settings" fallbackRole="h_admin">
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Profile */}
          <Card>
            <CardHeader
              title="Administrator Profile"
              description="Your display name and email appear in audit logs and system notifications."
            />
            <form onSubmit={handleProfileSave} className="space-y-5">
              <AvatarUpload
                value={avatar}
                name={`${adminFirstName} ${adminLastName}`.trim() || user?.name || 'HA'}
                onChange={setAvatar}
              />
              <div className="border-t border-card-border" />
              <div className="grid gap-4 md:grid-cols-2">
                <Input id="admin-firstName" value={adminFirstName} label="First Name" helperText="Name is managed via Keycloak and cannot be changed here." fullWidth disabled readOnly />
                <Input id="admin-lastName"  value={adminLastName}  label="Last Name"  helperText="Name is managed via Keycloak and cannot be changed here." fullWidth disabled readOnly />
                <Input id="admin-email" type="email" value={adminEmail} label="Email Address" helperText="Contact your system administrator to change email." fullWidth disabled readOnly />
              </div>
              <CardFooter className="flex justify-end">
                <Button type="submit" variant="primary" isLoading={isProfileSaving} aria-busy={isProfileSaving}>
                  Save Profile
                </Button>
              </CardFooter>
            </form>
          </Card>

          {/* Appearance */}
          <Card>
            <CardHeader
              title="Appearance"
              description="Set your dashboard appearance without changing page behavior."
            />
            <div className="flex flex-col gap-4 rounded-xl border border-card-border bg-surface-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-text-primary">Dark Mode</p>
                <p className="text-sm text-text-muted">Switch between light and dark theme</p>
              </div>
              <ThemeToggle />
            </div>
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
