import * as React from "react";

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-section px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2">
          <img src="/iict2.png" alt="IICT logo" className="h-8 w-8 object-contain" />
          <span className="text-sm font-semibold text-color-base">IICT Accounts</span>
        </div>

        <div className="rounded-xl border border-base bg-surface p-6 shadow-sm sm:p-8">
          <div className="mb-6 space-y-1">
            <h1 className="text-xl font-semibold text-color-base">{title}</h1>
            {subtitle && <p className="text-sm text-color-muted">{subtitle}</p>}
          </div>

          {children}

          {footer && <div className="mt-6 text-sm text-color-muted">{footer}</div>}
        </div>

        <p className="mt-6 text-center text-xs text-color-muted">Institute of ICT, SUST</p>
      </div>
    </div>
  );
}
