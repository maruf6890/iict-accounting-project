
import { Plus } from "lucide-react";
import { AppButton } from "../base/AppButton";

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
    <div className="flex items-center justify-between gap-4 mb-5">
      <div>
        <h1 className="text-lg font-medium text-color-base">{title}</h1>
        {description && <p className="text-sm text-color-muted mt-0.5">{description}</p>}
      </div>
      {actionLabel && onAction && (
        <AppButton onClick={onAction}>
          <Plus className="h-4 w-4" />
          {actionLabel}
        </AppButton>
      )}
    </div>
  );
}
