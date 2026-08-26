import { PermissionBadges } from "../accounts/permission-badges";
import { RoleBadge } from "../accounts/role-badge";
import { Permission, Role } from "../accounts/types";


interface AccessSummaryCardProps {
  role: Role;
  permissions: Permission[];
}

export function AccessSummaryCard({ role, permissions }: AccessSummaryCardProps) {
  return (
    <div className="space-y-3 rounded-xl border border-base bg-surface p-4">
      <div className="text-sm font-semibold text-color-base">Role & Permissions</div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-color-muted">Role</span>
        <RoleBadge role={role} />
      </div>
      <div>
        <div className="mb-1 text-xs text-color-muted">Permissions</div>
        <PermissionBadges permissions={permissions} />
      </div>
      <p className="text-xs text-color-muted">
        Contact an administrator to change your role or permissions.
      </p>
    </div>
  );
}
