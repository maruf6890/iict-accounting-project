"use client"

import * as React from "react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"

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
  Coins,
} from "lucide-react";
import Image from "next/image"

export const data = {
  user: {
    name: "Accountant",
    email: "accountant@sust.edu",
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
      title: "Budget",
      url: "#",
      icon: <Coins />,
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
        <SidebarHeader className="group-data-[collapsible=icon]:items-center gap-0">
           <div className="flex items-center gap-2 px-2 py-1.5">
  <div className="flex bg-subsection border border-base shadow-sm aspect-square size-8.5 items-center justify-center rounded-lg  text-sidebar-primary-foreground overflow-hidden">
    <Image
      width={18}
      height={18}
      src="/iict2.png"
      alt="IICT Logo"
      className="size-6.5 object-contain"
    />
  </div>
  <h1 className="truncate !text-base font-extrabold uppercase  text-ink group-data-[collapsible=icon]:hidden">
  Accounts & Budget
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
