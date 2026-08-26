import { Badge } from "@/components/ui/badge";
import { ACCOUNT_TYPE_LABEL } from "./account-types";
import { AccountType } from "./types";

const VARIANT: Record<AccountType, "default" | "secondary" | "outline" | "destructive"> = {
  income: "default",
  expense: "secondary",
  asset: "outline",
  liability: "destructive",
};

export function AccountTypeBadge({ type }: { type: AccountType }) {
  return (
    <Badge variant={VARIANT[type]} className="shrink-0 text-[10px] font-normal">
      {ACCOUNT_TYPE_LABEL[type]}
    </Badge>
  );
}
