import { UserAccount } from "./types";

export const initialUsers: UserAccount[] = [
  {
    id: "user_1",
    firstName: "Rezwan",
    lastName: "Karim",
    email: "rezwan.karim@iict.edu",
    phone: "+880 1711-000111",
    role: "Accountant",
    permissions: ["edit_budget", "audit_budget_bills"],
  },
  {
    id: "user_2",
    firstName: "Nusrat",
    lastName: "Jahan",
    email: "nusrat.jahan@iict.edu",
    phone: "+880 1911-222333",
    role: "Director",
    permissions: ["audit_log", "manage_user", "edit_budget", "audit_budget_bills"],
  },
  {
    id: "user_3",
    firstName: "Tanvir",
    lastName: "Ahmed",
    email: "tanvir.ahmed@iict.edu",
    phone: "+880 1611-444555",
    role: "Teacher/Officer",
    permissions: ["audit_log"],
  },
  {
    id: "user_4",
    firstName: "Farhana",
    lastName: "Islam",
    email: "farhana.islam@iict.edu",
    phone: "+880 1811-666777",
    role: "Accountant",
    permissions: ["edit_budget"],
  },
];
