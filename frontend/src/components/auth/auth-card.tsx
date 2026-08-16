import * as React from "react";

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground">
            IS
          </div>
          <span className="text-xs font-medium uppercase tracking-wide text-muted">
            IICT, SUST — Accounts
          </span>
        </div>

        <div className="rounded-xl border border-base bg-surface p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex flex-col gap-1">
            <h1 className="text-lg font-semibold text-ink">{title}</h1>
            {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
          </div>
          {children}
        </div>

        {footer && <div className="mt-6 text-center text-sm text-muted">{footer}</div>}
      </div>
    </div>
  );
}
