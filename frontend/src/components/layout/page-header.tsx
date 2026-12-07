import { Plus } from "lucide-react";
import { AppButton } from "../base/AppButton";
import { PageHeader as BasePageHeader } from "../base/PageHeader";

/** Same header as every other page; this variant just takes a ready-made action button. */
export function PageHeader({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <BasePageHeader
      title={title}
      description={description}
      actions={
        actionLabel && onAction ? (
          <AppButton onClick={onAction}>
            <Plus className="h-4 w-4" />
            {actionLabel}
          </AppButton>
        ) : undefined
      }
    />
  );
}
