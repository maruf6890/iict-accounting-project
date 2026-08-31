"use client";

import { useState } from "react";

import { AccessSummaryCard } from "./access-summary-card";
import { ActivityLogCard } from "./activity-log-card";
import { ChangePasswordForm } from "./change-password-form";
import { profileToInfoValues } from "./factories";
import { initialActivity, initialProfile } from "./initial-data";
import { PhotoCard } from "./photo-card";
import { ProfileHeaderCard } from "./profile-header-card";
import { ProfileInfoForm } from "./profile-info-form";
import { ProfileTabKey, ProfileTabs } from "./profile-tabs";
import { SignatureCard } from "./signature-card";
import { ActivityEntry, ChangePasswordValues, ProfileData, ProfileInfoValues } from "./types";
import { UploadedFile } from "../accounts/types";
import PageWrapper from "@/components/base/PageWrapper";
import { useRouter } from "next/navigation";

export interface UserProfilePageProps {
  initialProfile?: ProfileData;
  initialActivity?: ActivityEntry[];
  onSaveInfo?: (values: ProfileInfoValues) => void | Promise<void>;
  onChangePassword?: (values: ChangePasswordValues) => void | Promise<void>;
  onUploadPhoto?: (file: UploadedFile | null) => void | Promise<void>;
  onUploadSignature?: (file: UploadedFile | null) => void | Promise<void>;
  onLogout?: () => void;
}

export function UserProfilePage({
  initialProfile: seedProfile = initialProfile,
  initialActivity: seedActivity = initialActivity,
  onSaveInfo,
  onChangePassword,
  onUploadPhoto,
  onUploadSignature,
  onLogout,
}: UserProfilePageProps) {
  const [profile, setProfile] = useState<ProfileData>(seedProfile);
  const [tab, setTab] = useState<ProfileTabKey>("profile");
  const router = useRouter();

  const handleSaveInfo = async (values: ProfileInfoValues) => {
    setProfile((p) => ({ ...p, ...values }));
    await onSaveInfo?.(values);
  };

  const handleUploadPhoto = async (file: UploadedFile | null) => {
    if (file?.previewUrl) setProfile((p) => ({ ...p, profilePhotoUrl: file.previewUrl }));
    await onUploadPhoto?.(file);
  };

  const handleUploadSignature = async (file: UploadedFile | null) => {
    if (file?.previewUrl) setProfile((p) => ({ ...p, signatureUrl: file.previewUrl }));
    await onUploadSignature?.(file);
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      router.push("/login");
    }
  };

  const initials = `${profile.firstName[0] ?? ""}${profile.lastName[0] ?? ""}`.toUpperCase();

  return (
    <PageWrapper>
      <ProfileHeaderCard profile={profile} onLogout={handleLogout} />

      <ProfileTabs tab={tab} onChange={setTab} />

      {tab === "profile" && (
        <div className="space-y-4">
          <ProfileInfoForm
            initialValues={profileToInfoValues(profile)}
            onSave={handleSaveInfo}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <PhotoCard
              currentPhotoUrl={profile.profilePhotoUrl}
              fallbackInitials={initials || "?"}
              onSave={handleUploadPhoto}
            />
            <SignatureCard
              currentSignatureUrl={profile.signatureUrl}
              onSave={handleUploadSignature}
            />
          </div>
        </div>
      )}

      {tab === "security" && (
        <ChangePasswordForm onSave={(values) => onChangePassword?.(values)} />
      )}

      {tab === "access" && (
        <div className="space-y-4">
          <AccessSummaryCard role={profile.role} permissions={profile.permissions} />
          <ActivityLogCard entries={seedActivity} />
        </div>
      )}
    </PageWrapper>
  );
}
