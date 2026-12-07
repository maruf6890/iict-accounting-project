import { RoleBadge } from "../accounts/role-badge";
import { ROLE_DESCRIPTION } from "../accounts/roles";
import { Role } from "../accounts/types";

interface AccessSummaryCardProps {
  role: Role;
}

export function AccessSummaryCard({ role }: AccessSummaryCardProps) {
  return (
    <div className="space-y-3 rounded-xl border border-base bg-surface p-4">
      <div className="text-sm font-semibold text-color-base">Role</div>
      <div className="flex items-center gap-2">
        <RoleBadge role={role} />
      </div>
      <p className="text-xs text-color-muted">{ROLE_DESCRIPTION[role]}</p>
    </div>
  );
}
