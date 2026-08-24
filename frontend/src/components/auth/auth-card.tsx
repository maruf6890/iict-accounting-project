import * as React from "react";

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6">

        {/* Brand / Logo Header */}
        <div className="flex items-center justify-center space-y-3 text-center">
          <img
            src="/iict2.png"
            alt="SUST Logo"
            className="h-20 w-20 object-contain"
          />
          <h2 className="text-xs font-semibold uppercase tracking-widest text-ict">
            ACCOUNTS AND BUDGET PORTAL
          </h2>

        </div>

        {/* Main Card Container */}
        <div className="rounded-2xl border border-base bg-surface p-8 shadow-xl shadow-black/[0.03] backdrop-blur-xl sm:p-10">
          <div className="mb-8 space-y-1.5">
            <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-ink leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          <div className="space-y-5">
            {children}
          </div>
        </div>

        {/* Footer */}
        {footer && (
          <div className="text-center text-xs text-muted">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}