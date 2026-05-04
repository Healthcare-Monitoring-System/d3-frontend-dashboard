"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { Card, CardFooter, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { AvatarUpload } from "@/components/ui/AvatarUpload";
import { useToast } from "@/components/notifications/ToastProvider";
import { useAuthStore } from "@/lib/stores/authStore";

export default function HospitalAdminSettingsPage() {
  const toast = useToast();
  const { user, setUser } = useAuthStore();

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState("+91 98765 42100");
  const [avatar, setAvatar] = useState<string | undefined>(user?.avatar);

  const handleSaveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) return;

    setUser({
      ...user,
      name,
      email,
      avatar,
    });
    toast.success("Profile saved", "Hospital admin profile settings updated.");
  };

  return (
    <RoleLayout allowedRole="hospital_admin">
      <DashboardShell title="Settings">
        <div className="mx-auto max-w-3xl space-y-6">
          <Card>
            <CardHeader
              title="Hospital Admin Profile"
              description="Manage your profile details used across assignments, alerts, and approvals."
            />
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <AvatarUpload
                value={avatar}
                name={name || user?.name || "HA"}
                onChange={setAvatar}
              />

              <div className="grid gap-4 md:grid-cols-2">
                <Input
                  id="ha-name"
                  label="Full Name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  fullWidth
                />
                <Input
                  id="ha-email"
                  type="email"
                  label="Email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  fullWidth
                />
              </div>

              <Input
                id="ha-phone"
                label="Phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                helperText="This contact number is displayed in hospital workflow escalations."
                fullWidth
              />

              <div className="rounded-xl border border-card-border bg-surface-muted/40 p-4">
                <p className="text-sm font-semibold text-text-primary">
                  Assigned Hospital
                </p>
                <p className="mt-1 text-sm text-text-secondary">
                  {user?.hospitalName ?? "Demo General Hospital"}
                </p>
              </div>

              <CardFooter className="flex justify-end">
                <Button type="submit" variant="primary">
                  Save Profile
                </Button>
              </CardFooter>
            </form>
          </Card>

          <Card>
            <CardHeader
              title="Appearance"
              description="Switch between light and dark modes while keeping the same dashboard layout pattern."
            />
            <div className="flex flex-col gap-4 rounded-xl border border-card-border bg-surface-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-text-primary">Theme Mode</p>
                <p className="text-sm text-text-muted">
                  This applies globally across hospital admin pages.
                </p>
              </div>
              <ThemeToggle />
            </div>
          </Card>
        </div>
      </DashboardShell>
    </RoleLayout>
  );
}
