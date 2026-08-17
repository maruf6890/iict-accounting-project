"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  Wallet,
  Receipt,
  Landmark,
  Plus,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";

const stats = [
  {
    title: "Total Funds",
    value: "৳ 12.5M",
    icon: Wallet,
    description: "Available funds",
  },
  {
    title: "Total Budget",
    value: "৳ 25.0M",
    icon: Landmark,
    description: "Current budget",
  },
  {
    title: "Total Income",
    value: "৳ 8.2M",
    icon: ArrowUpRight,
    description: "This accounting period",
  },
  {
    title: "Total Expense",
    value: "৳ 5.6M",
    icon: ArrowDownRight,
    description: "This accounting period",
  },
];

const recentVouchers = [
  {
    voucher: "PV-1023",
    type: "Payment",
    description: "Office Equipment",
    date: "17 Aug 2026",
    amount: "৳ 50,000",
  },
  {
    voucher: "RV-1022",
    type: "Receipt",
    description: "Training Fee",
    date: "16 Aug 2026",
    amount: "৳ 25,000",
  },
  {
    voucher: "PV-1021",
    type: "Payment",
    description: "Salary",
    date: "15 Aug 2026",
    amount: "৳ 320,000",
  },
];

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of your accounting activities."
      />

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-base bg-surface p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-primary">{stat.title}</p>

                <div className="rounded-lg bg-section p-2">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
              </div>

              <p className="mt-3 text-2xl font-semibold text-ink">
                {stat.value}
              </p>

              <p className="mt-1 text-xs text-primary">{stat.description}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="rounded-xl border border-base bg-surface p-5">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-ink">Quick Actions</h2>
          <p className="text-sm text-primary">Common accounting actions</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button>
            <Plus className="h-4 w-4" />
            New Voucher
          </Button>

          <Button variant="outline">
            <Plus className="h-4 w-4" />
            Add Bank
          </Button>

          <Button variant="outline">
            <Plus className="h-4 w-4" />
            Add Fund
          </Button>
        </div>
      </div>

      {/* Recent Vouchers */}
      <div className="rounded-xl border border-base bg-surface">
        <div className="border-b border-base p-5">
          <h2 className="text-base font-semibold text-ink">Recent Vouchers</h2>
          <p className="text-sm text-primary">Latest accounting transactions</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-base bg-section text-left">
                <th className="px-5 py-3 text-xs font-semibold uppercase text-primary">
                  Voucher
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase text-primary">
                  Type
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase text-primary">
                  Description
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase text-primary">
                  Date
                </th>
                <th className="px-5 py-3 text-right text-xs font-semibold uppercase text-primary">
                  Amount
                </th>
              </tr>
            </thead>

            <tbody>
              {recentVouchers.map((voucher) => (
                <tr
                  key={voucher.voucher}
                  className="border-b border-base last:border-0 hover:bg-section/60"
                >
                  <td className="px-5 py-3 font-medium text-ink">
                    {voucher.voucher}
                  </td>

                  <td className="px-5 py-3">
                    <span className="rounded-full bg-section px-2.5 py-1 text-xs font-medium text-ink">
                      {voucher.type}
                    </span>
                  </td>

                  <td className="px-5 py-3 text-ink">
                    {voucher.description}
                  </td>

                  <td className="px-5 py-3 text-ink">{voucher.date}</td>

                  <td className="px-5 py-3 text-right font-medium text-ink">
                    {voucher.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
