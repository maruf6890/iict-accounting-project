import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface StatusScreenAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

interface StatusScreenProps {
  /** Small label above the title, e.g. "404" or "Error". */
  code?: string;
  icon?: React.ReactNode;
  title: string;
  description?: string;
  primaryAction?: StatusScreenAction;
  secondaryAction?: StatusScreenAction;
  /** Small muted technical detail, e.g. an error digest — shown for debugging. */
  details?: string;
  className?: string;
}

function ActionButton({
  action,
  variant,
}: {
  action: StatusScreenAction;
  variant: "primary" | "secondary";
}) {
  const classes = cn(
    "rounded-md px-4 py-2 text-sm font-medium transition-colors",
    variant === "primary"
      ? "bg-primary text-primary-foreground hover:opacity-90"
      : "border border-base bg-surface text-ink hover:border-hover"
  );

  if (action.href) {
    return (
      <Link href={action.href} className={classes}>
        {action.label}
      </Link>
    );
  }

  return (
    <button type="button" onClick={action.onClick} className={classes}>
      {action.label}
    </button>
  );
}

export function StatusScreen({
  code,
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  details,
  className,
}: StatusScreenProps) {
  return (
    <div
      className={cn(
        "flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center",
        className
      )}
    >
      {icon && (
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-section">
          {icon}
        </div>
      )}
      {code && (
        <span className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{code}</span>
      )}
      <h1 className="text-xl font-semibold text-ink">{title}</h1>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}

      {(primaryAction || secondaryAction) && (
        <div className="mt-2 flex items-center gap-3">
          {primaryAction && <ActionButton action={primaryAction} variant="primary" />}
          {secondaryAction && <ActionButton action={secondaryAction} variant="secondary" />}
        </div>
      )}

      {details && (
        <p className="mt-4 max-w-md truncate rounded-md bg-section px-3 py-1.5 text-xs text-muted-foreground">
          {details}
        </p>
      )}
    </div>
  );
}
