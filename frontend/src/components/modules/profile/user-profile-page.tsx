"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import PageWrapper from "@/components/base/PageWrapper";
import { LoadError } from "@/components/base/load-error";
import { authApi, profileApi } from "@/lib/api";
import { AccessSummaryCard } from "./access-summary-card";
import { ActivityLogCard } from "./activity-log-card";
import { ChangePasswordForm } from "./change-password-form";
import { profileToInfoValues } from "./factories";
import { PhotoCard } from "./photo-card";
import { ProfileHeaderCard } from "./profile-header-card";
import { ProfileInfoForm } from "./profile-info-form";
import { ProfileTabKey, ProfileTabs } from "./profile-tabs";
import { SignatureCard } from "./signature-card";
import { ActivityEntry, ChangePasswordValues, ProfileData, ProfileInfoValues } from "./types";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong");

export function UserProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [tab, setTab] = useState<ProfileTabKey>("profile");

  const loadActivity = useCallback(async () => {
    try {
      setActivity(await profileApi.activity());
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setActivityLoading(false);
    }
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      setProfile(await authApi.me());
      setLoadError(null);
    } catch (err) {
      setLoadError(err);
    }
  }, []);

  useEffect(() => {
    loadProfile();
    loadActivity();
  }, [loadProfile, loadActivity]);

  const infoValues = useMemo(() => (profile ? profileToInfoValues(profile) : null), [profile]);

  // Each save returns the updated profile; the API layer also refreshes the sidebar.
  const afterSave = async (updated: ProfileData) => {
    setProfile(updated);
    await loadActivity();
  };

  const handleSaveInfo = async (values: ProfileInfoValues) => {
    await afterSave(
      await profileApi.update({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        phone: values.phone.trim(),
      })
    );
  };

  const handleChangePassword = async (values: ChangePasswordValues) => {
    await profileApi.changePassword(values.currentPassword, values.newPassword);
    // The backend signs out every session, including this one.
    toast.success("Password changed. Sign in with your new password.");
    await authApi.logout();
    window.location.href = "/login";
  };

  const handleLogout = async () => {
    await authApi.logout();
    window.location.href = "/login";
  };

  if (loadError && !profile) {
    return (
      <PageWrapper>
        <LoadError
          error={loadError}
          onRetry={async () => {
            await Promise.all([loadProfile(), loadActivity()]);
          }}
        />
      </PageWrapper>
    );
  }

  if (!profile || !infoValues) {
    return (
      <PageWrapper>
        <p className="text-sm text-color-muted">Loading…</p>
      </PageWrapper>
    );
  }

  const initials = `${profile.firstName[0] ?? ""}${profile.lastName[0] ?? ""}`.toUpperCase();

  return (
    <PageWrapper>
      <ProfileHeaderCard profile={profile} onLogout={handleLogout} />

      <ProfileTabs tab={tab} onChange={setTab} />

      {tab === "profile" && (
        <div className="space-y-4">
          <ProfileInfoForm initialValues={infoValues} onSave={handleSaveInfo} />
          <div className="grid gap-4 sm:grid-cols-2">
            <PhotoCard
              currentPhotoUrl={profile.profilePhotoUrl}
              fallbackInitials={initials || "?"}
              onSave={async (file) => afterSave(await profileApi.uploadImage("photo", file))}
              onRemove={async () => afterSave(await profileApi.removeImage("photo"))}
            />
            <SignatureCard
              currentSignatureUrl={profile.signatureUrl}
              onSave={async (file) => afterSave(await profileApi.uploadImage("signature", file))}
              onRemove={async () => afterSave(await profileApi.removeImage("signature"))}
            />
          </div>
        </div>
      )}

      {tab === "security" && <ChangePasswordForm onSave={handleChangePassword} />}

      {tab === "access" && (
        <div className="space-y-4">
          <AccessSummaryCard role={profile.role} permissions={profile.permissions} />
          <ActivityLogCard entries={activity} loading={activityLoading} />
        </div>
      )}
    </PageWrapper>
  );
}
