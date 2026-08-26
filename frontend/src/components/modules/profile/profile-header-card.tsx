import { RoleBadge, UserAvatar } from "@/components/modules/accounts";
import { ProfileData } from "./types";

export function ProfileHeaderCard({ profile }: { profile: ProfileData }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-base bg-surface p-4">
      <UserAvatar user={profile} size={64} />
      <div>
        <div className="text-lg font-bold text-color-base">
          {profile.firstName} {profile.lastName}
        </div>
        <div className="text-sm text-color-muted">{profile.email}</div>
        <div className="mt-1.5">
          <RoleBadge role={profile.role} />
        </div>
      </div>
    </div>
  );
}
