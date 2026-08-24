"use client"

import * as React from "react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { TooltipProvider } from "./ui/tooltip"
import {
  LandmarkIcon,
  WalletIcon,
  BanknoteIcon,
  Settings2Icon,
  ClipboardListIcon,
  BookMarkedIcon,
} from "lucide-react";

export const data = {
  user: {
    name: "Dipok Paul",
    email: "dipok.paul@sust.edu",
    avatar: "/avatars/dipok-paul.jpg",
  },
  teams: [
    {
      name: "Further Development of SUST",
      logo: <LandmarkIcon />,
      plan: "UGC ADP Grant",
    },
    {
      name: "Revenue",
      logo: <WalletIcon />,
      plan: "Recurring",
    },
    {
      name: "Capital Fund",
      logo: <BanknoteIcon />,
      plan: "Restricted",
    },
  ],
  navMain: [


    {
      title: "Setup",
      url: "#",
      icon: <Settings2Icon />,
      isActive: true,
      items: [
        { title: "Fund Control Information", url: "/fund-control" },
        { title: "Chart of Accounts Information", url: "/chart-of-accounts" },
        { title: "Bank, Branch and Account Information", url: "/banking" },
        { title: "Accounting Period Information", url: "/accounting-periods" },
        { title: "Cost Centre Information", url: "/cost-centres" },
        { title: "Voucher Configuration Information", url: "/voucher-configuration" },
      ],
    },
    {
      title: "Activities",
      url: "#",
      icon: <ClipboardListIcon />,
      items: [
        { title: "Advance Application Information", url: "/advance-application" },
        { title: "Advance Issue Information", url: "/advance-issue" },
        { title: "Advance Adjustment Application Information", url: "/advance-adjustment-application" },
        { title: "Advance Adjustment Information", url: "/advance-adjustment" },
        { title: "Voucher Information", url: "/vouchers" },
        { title: "Cheque Register Information", url: "/cheque-register" },
        { title: "Voucher Posting Information", url: "/voucher-posting" },
      ],
    },
    {
      title: "Reports",
      url: "#",
      icon: <BookMarkedIcon />,
      items: [
        { title: "Ledger Information", url: "/reports/ledger" },
        { title: "Cash/Bank Book Summary Information", url: "/reports/bank-book-summary" },
        { title: "Cash/Bank Book Debit Information", url: "/reports/bank-book-debit" },
        { title: "Cash/Bank Book Credit Information", url: "/reports/bank-book-credit" },
      ],
    },
    {
      title: "Budget",
      url: "#",
      icon: <Settings2Icon />,
      items: [
        {
          title: "Income",
          url: "/budget/income",
        },
        {
          title: "Expense",
          url: "/budget/expense",
        },

      ],
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <TooltipProvider>
      <Sidebar collapsible="icon" {...props}>
        <SidebarHeader className="group-data-[collapsible=icon]:items-center">
          <div className="flex items-center gap-2">
            <img
              src="/iict2.png"
              alt="SUST Logo"
              className="h-16 w-16 object-contain"
            />

            <h1 className="truncate text-lg font-semibold text-ink group-data-[collapsible=icon]:hidden">
              Accounting
            </h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <NavMain items={data.navMain} />
        </SidebarContent>
        <SidebarFooter>
          <NavUser user={data.user} />
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
    </TooltipProvider>
  );
}
