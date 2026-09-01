// import { UserAccount } from "./types";

// export const initialUsers: UserAccount[] = [
//   {
//     id: "user_1",
//     firstName: "Rezwan",
//     lastName: "Karim",
//     email: "rezwan.karim@iict.edu",
//     phone: "+880 1711-000111",
//     role: "Accountant",
//     permissions: ["edit_budget", "audit_budget_bills"],
//   },
//   {
//     id: "user_2",
//     firstName: "Md Reza",
//     lastName: "Selim",
//     email: "reza.selim@iict.edu",
//     phone: "+880 1911-222333",
//     role: "Director",
//     permissions: ["audit_log", "manage_user", "edit_budget", "audit_budget_bills"],
//   },
//   {
//     id: "user_3",
//     firstName: "Tanvir",
//     lastName: "Ahmed",
//     email: "tanvir.ahmed@iict.edu",
//     phone: "+880 1611-444555",
//     role: "Teacher/Officer",
//     permissions: ["audit_log"],
//   },
//   {
//     id: "user_4",
//     firstName: "Farhana",
//     lastName: "Islam",
//     email: "farhana.islam@iict.edu",
//     phone: "+880 1811-666777",
//     role: "Accountant",
//     permissions: ["edit_budget"],
//   },
// ];
import { UserAccount } from "./types";

export const initialUsers: UserAccount[] = [
  {
    id: "user_1",
    firstName: "Mohammad Reza",
    lastName: "Selim",
    email: "director-iict@sust.edu",
    phone: "01715244148",
    role: "Director",
    permissions: [
      "audit_log",
      "manage_user",
      "edit_budget",
      "audit_budget_bills",
    ],
  },

  {
    id: "user_2",
    firstName: "Ahsan",
    lastName: "Habib",
    email: "ahabib-iict@sust.edu",
    phone: "01710605090",
    role: "Teacher/Officer",
    permissions: ["manage_user",
      "edit_budget",],
  },
  {
    id: "user_3",
    firstName: "Dewan Hasib Raza",
    lastName: "Chouhdhury",
    email: "dewan-iict@sust.edu",
    phone: "01787604952",
    role: "Teacher/Officer",
    permissions: ["audit_log"],
  },
  {
    id: "user_4",
    firstName: "Aktaruzzaman",
    lastName: "Rasel",
    email: "aktaruzzaman-iict@sust.edu",
    phone: "01736028684",
    role: "Teacher/Officer",
    permissions: [],
  },
  {
    id: "user_5",
    firstName: "Md. Hasan Mahmud",
    lastName: "Khan",
    email: "mdhasan-iict@sust.edu",
    phone: "01739989966",
    role: "Teacher/Officer",
    permissions: [],
  },
  {
    id: "user_6",
    firstName: "Arif",
    lastName: "Hossain",
    email: "arif-iict@sust.edu",
    phone: "01717602894",
    role: "Accountant",
    permissions: ["edit_budget", "audit_budget_bills"],
  },


  // {
  //   id: "user_5",
  //   firstName: "Sayma Sultana",
  //   lastName: "Chowdhury",
  //   email: "sayma-iict@sust.edu",
  //   phone: "",
  //   role: "Teacher/Officer",
  //   permissions: ["manage_user",
  //     "edit_budget",],
  // },
];
