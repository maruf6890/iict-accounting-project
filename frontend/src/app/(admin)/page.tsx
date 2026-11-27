"use client";

import Link from "next/link";
import { Plus, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import PageWrapper from "@/components/base/PageWrapper";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/lib/use-permissions";

export default function AdminPage() {
  const { canEdit } = usePermissions();
  const quickActions = canEdit
    ? [
        { label: "Add Bank", href: "/banking", icon: Plus },
        { label: "Add Fund", href: "/fund-control", icon: Plus },
      ]
    : [{ label: "View budgets", href: "/budget", icon: ArrowRight }];

  return (
    <PageWrapper>
      <PageHeader title="Dashboard" description="Overview of your accounting activities." />

      {/* Quick Actions */}
      <div className="rounded-xl border border-base bg-surface p-5">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-ink">Quick Actions</h2>
          <p className="text-sm text-muted-foreground">Common accounting actions</p>
        </div>

        <div className="flex flex-wrap gap-3">
          {quickActions.map((action) => (
            <Button key={action.href} asChild variant="outline">
              <Link href={action.href}>
                <action.icon className="h-4 w-4" />
                {action.label}
              </Link>
            </Button>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}
