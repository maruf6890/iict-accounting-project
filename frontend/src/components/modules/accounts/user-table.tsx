"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PermissionBadges } from "./permission-badges";
import { RoleBadge } from "./role-badge";
import { UserAccount } from "./types";
import { UserAvatar } from "./user-avatar";

interface UserTableProps {
  users: UserAccount[];
  onEdit: (user: UserAccount) => void;
  onDelete: (user: UserAccount) => void;
}

export function UserTable({ users, onEdit, onDelete }: UserTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-base bg-surface">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-base bg-section text-left text-[11px] uppercase tracking-wide text-color-muted">
            <th className="px-3 py-2 font-medium">User</th>
            <th className="px-3 py-2 font-medium">Contact</th>
            <th className="px-3 py-2 font-medium">Role</th>
            <th className="px-3 py-2 font-medium">Permissions</th>
            <th className="px-3 py-2 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-b border-base last:border-b-0 hover:bg-section">
              <td className="px-3 py-2">
                <div className="flex items-center gap-2">
                  <UserAvatar user={user} />
                  <div>
                     <span className="font-medium text-color-base">
                    {user.firstName} {user.lastName}
                  </span>
                    <div className="text-xs text-color-muted">{user.jobPosition}</div>
                  </div>
                </div>
              </td>
              <td className="px-3 py-2 text-color-muted">
                <div>{user.email}</div>
                <div className="text-xs">{user.phone}</div>
              </td>
              <td className="px-3 py-2">
                <RoleBadge role={user.role} />
              </td>
              <td className="px-3 py-2">
                <PermissionBadges permissions={user.permissions} />
              </td>
              <td className="px-3 py-2">
                <div className="flex justify-end gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(user)}
                    title="Edit user"
                  >
                    <Pencil size={14} />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onDelete(user)}
                    title="Remove user"
                  >
                    <Trash2 size={14} className="text-destructive" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}

          {users.length === 0 && (
            <tr>
              <td colSpan={5} className="px-3 py-6 text-center text-color-muted">
                No users yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
