import { Badge } from "@/components/ui/badge";
import { PERMISSION_OPTIONS } from "./permissions";
import { Permission } from "./types";

export function PermissionBadges({ permissions }: { permissions: Permission[] }) {
  if (permissions.length === 0) {
    return <span className="text-xs text-color-muted">No permissions</span>;
  }

  return (
    <div className="flex flex-wrap gap-1">
      {permissions.map((p) => {
        const opt = PERMISSION_OPTIONS.find((o) => o.value === p);
        return (
          <Badge key={p} variant="outline" className="text-[10px] font-normal">
            {opt?.label ?? p}
          </Badge>
        );
      })}
    </div>
  );
}
