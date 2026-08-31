import { ActivityEntry, ProfileData } from "./types";

export const initialProfile: ProfileData = {
  firstName: "Md",
  lastName: "Selim",
  email: "reza.selim@sust.edu",
  phone: "+880 1911-222333",
  role: "Director",
  permissions: ["audit_log", "manage_user", "edit_budget", "audit_budget_bills"],
  password: "password1234"
};

export const initialActivity: ActivityEntry[] = [
  { id: "act_1", action: "Signed in", timestamp: "Today, 9:12 AM", detail: "Chrome on Windows" },
  {
    id: "act_2",
    action: "Edited budget line",
    timestamp: "Yesterday, 4:47 PM",
    detail: "Income → Registration Fee",
  },
  { id: "act_3", action: "Changed password", timestamp: "3 days ago" },
  { id: "act_4", action: "Approved bill", timestamp: "1 week ago", detail: "Bill #IICT-2026-014" },
];
