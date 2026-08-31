import { Badge } from "@/components/ui/badge";
import { Role } from "./types";

const ROLE_VARIANT: Record<Role, "default" | "secondary" | "outline"> = {
  Director: "default",
  Accountant: "secondary",
  "Teacher": "outline",
  "Officer": "outline",
};

export function RoleBadge({ role }: { role: Role }) {
  return <Badge variant={ROLE_VARIANT[role]}>{role}</Badge>;
}
