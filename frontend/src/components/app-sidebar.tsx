"use client"

import * as React from "react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { TooltipProvider } from "./ui/tooltip"
import {
  LandmarkIcon,
  WalletIcon,
  BanknoteIcon,
  Settings2Icon,
  Coins,
  User,
  User2Icon,
  LogOutIcon
} from "lucide-react";
import Image from "next/image"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import Link from "next/link"
import { authApi } from "@/lib/api"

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
        { title: "Fund Control", url: "/fund-control" },
        { title: "Accounts Head ", url: "/chart-of-accounts" },
        { title: "Bank Account Information", url: "/banking" },
        { title: "Accounting Period", url: "/accounting-periods" },
        { title: "API Keys", url: "/api-keys" }
      ],
    },
    {
      title: "Budget",
      url: "/budget",
      icon: <Coins />
    },
    {
      title: "User Account",
      url: "/user-accounts",
      icon: <User />
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  // The signed-in user, kept in localStorage by the API layer and refreshed on
  // login, on every protected page load, and after profile edits.
  const [user, setUser] = React.useState({ name: "", email: "", avatar: "" as string | undefined })

  React.useEffect(() => {
    const loadProfile = () => {
      const current = authApi.currentUser()
      setUser({
        name: current ? `${current.firstName} ${current.lastName}`.trim() : "",
        email: current?.email ?? "",
        avatar: current?.profilePhotoUrl ?? undefined,
      })
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === "user_profile") {
        loadProfile()
      }
    }

    loadProfile()
    window.addEventListener("user-profile-updated", loadProfile)
    window.addEventListener("storage", onStorage)

    return () => {
      window.removeEventListener("user-profile-updated", loadProfile)
      window.removeEventListener("storage", onStorage)
    }
  }, [])

  return (
    <TooltipProvider>
      <Sidebar collapsible="icon" {...props}>
        <SidebarHeader className="group-data-[collapsible=icon]:items-center gap-0">
          <div className="flex items-center gap-2 px-2 py-1.5">
            <div className="flex bg-subsection border border-base shadow-sm aspect-square size-8.5 items-center justify-center rounded-lg text-sidebar-primary-foreground overflow-hidden">
              <Image
                width={18}
                height={18}
                src="/iict2.png"
                alt="IICT Logo"
                className="size-6.5 object-contain"
              />
            </div>
            <h1 className="truncate !text-base font-extrabold uppercase text-ink group-data-[collapsible=icon]:hidden">
              Finance
            </h1>
          </div>
        </SidebarHeader>

        <SidebarContent>
          <NavMain items={data.navMain} />
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild size="lg">
                <Link href="/profile" className="flex bg-section gap-2 items-center">
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarImage src={user.avatar || undefined} alt={user.name} />
                    <AvatarFallback className="rounded-lg">
                      {user.name
                        ?.split(" ")
                        .map((name) => name[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 min-w-0 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{user.name}</span>
                    <span className="truncate text-xs">{user.email}</span>

                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Log out"
                onClick={async () => {
                  await authApi.logout()
                  window.location.href = "/login"
                }}
              >
                <LogOutIcon />
                <span>Log out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

      </Sidebar>
    </TooltipProvider>
  );
}