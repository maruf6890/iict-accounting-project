import { RoleBadge, UserAvatar } from "@/components/modules/accounts";
import { ProfileData } from "./types";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export function ProfileHeaderCard({
  profile,
  onLogout,
}: {
  profile: ProfileData;
  onLogout?: () => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-base bg-surface p-4">
      <div className="flex items-center gap-4">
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
      {onLogout && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="flex items-center gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={onLogout}
        >
          <LogOut size={14} />
          Logout
        </Button>
      )}
    </div>
  );
}
