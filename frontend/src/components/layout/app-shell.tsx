"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Banknote,
  BookOpen,
  Building2,
  CalendarRange,
  LayoutDashboard,
  ReceiptText,
  Settings2,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/fund-control", label: "Fund Control", icon: Wallet },
  { href: "/chart-of-accounts", label: "Chart of Accounts", icon: BookOpen },
  { href: "/cost-centres", label: "Cost Centres", icon: Building2 },
  { href: "/accounting-periods", label: "Accounting Periods", icon: CalendarRange },
  { href: "/banking", label: "Banking", icon: Banknote },
  { href: "/voucher-configuration", label: "Voucher Configuration", icon: Settings2 },
  { href: "/vouchers", label: "Vouchers", icon: ReceiptText },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-base bg-surface">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-base">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-semibold text-sm">
            S
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-ink">SUST-AMS</p>
            <p className="text-xs text-muted">IICT Accounts</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 flex flex-col gap-0.5">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                  active ? "bg-primary text-primary-foreground" : "text-ink hover:bg-section"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-base px-4 py-3">
          <p className="text-xs text-muted">Logged in as</p>
          <p className="text-sm font-medium text-ink">Dipok Paul</p>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-between border-b border-base bg-surface px-4 md:px-6 py-3">
          <p className="text-sm text-muted md:hidden font-medium text-ink">SUST-AMS</p>
          <div className="hidden md:block" />
          <div className="flex items-center gap-2 text-sm text-muted">
            <span>Further Development of SUST (Jan 2017 – Jun 2020)</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
