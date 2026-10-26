"use client";

import { Pencil, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PermissionBadges } from "./permission-badges";
import { RoleBadge } from "./role-badge";
import { UserAccount } from "./types";
import { UserAvatar } from "./user-avatar";

interface UserTableProps {
  users: UserAccount[];
  loading?: boolean;
  /** The signed-in user can't deactivate themselves. */
  currentUserId?: string;
  onEdit: (user: UserAccount) => void;
  onDeactivate: (user: UserAccount) => void;
}

export function UserTable({ users, loading, currentUserId, onEdit, onDeactivate }: UserTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-base bg-surface">
      <table className="w-full min-w-[760px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-base bg-section text-left text-[11px] uppercase tracking-wide text-color-muted">
            <th className="px-3 py-2 font-medium">User</th>
            <th className="px-3 py-2 font-medium">Contact</th>
            <th className="px-3 py-2 font-medium">Role</th>
            <th className="px-3 py-2 font-medium">Permissions</th>
            <th className="px-3 py-2 font-medium">Status</th>
            <th className="px-3 py-2 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {!loading &&
            users.map((user) => (
              <tr
                key={user.id}
                className={`border-b border-base last:border-b-0 hover:bg-section ${user.isActive ? "" : "opacity-60"}`}
              >
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    <UserAvatar user={user} />
                    <div>
                      <span className="font-medium text-color-base">
                        {user.firstName} {user.lastName}
                        {user.id === currentUserId && <span className="ml-1 text-xs text-color-muted">(you)</span>}
                      </span>
                      <div className="text-xs text-color-muted">{user.jobTitle}</div>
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
                  {user.role === "director" ? (
                    <span className="text-xs text-color-muted">Full access</span>
                  ) : (
                    <PermissionBadges permissions={user.permissions} />
                  )}
                </td>
                <td className="px-3 py-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      user.isActive ? "bg-green-100 text-green-800" : "bg-section text-color-muted"
                    }`}
                  >
                    {user.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-3 py-2">
                  <div className="flex justify-end gap-1">
                    <Button type="button" variant="ghost" size="icon" onClick={() => onEdit(user)} title="Edit user">
                      <Pencil size={14} />
                    </Button>
                    {user.isActive && user.id !== currentUserId && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onDeactivate(user)}
                        title="Deactivate user"
                      >
                        <UserX size={14} className="text-destructive" />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}

          {(loading || users.length === 0) && (
            <tr>
              <td colSpan={6} className="px-3 py-6 text-center text-color-muted">
                {loading ? "Loading…" : "No users yet."}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
