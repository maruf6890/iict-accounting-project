import { Badge } from "@/components/ui/badge";
import { ROLE_LABEL } from "./roles";
import { Role } from "./types";

const ROLE_VARIANT: Record<Role, "default" | "secondary" | "outline"> = {
  director: "default",
  accountant: "secondary",
  officer: "outline",
  teacher: "outline",
  guest: "outline",
};

export function RoleBadge({ role }: { role: Role }) {
  return <Badge variant={ROLE_VARIANT[role] ?? "outline"}>{ROLE_LABEL[role] ?? role}</Badge>;
}
