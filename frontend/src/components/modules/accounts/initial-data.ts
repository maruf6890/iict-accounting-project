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
    jobPosition: "Director",
    email: "director-iict@sust.edu",
    phone: "+8801972357830",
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
    jobPosition: "Associate Professor",
    email: "ahabib-iict@sust.edu",
    phone: "+8801915796886",
    role: "Teacher",
    permissions: ["audit_log"],
  },
  {
    id: "user_3",
    firstName: "Fazle Rabbi",
    lastName: "Rakib",
    jobPosition: "Lecturer",
    email: "rakib-iict@sust.edu",
    phone: "+8801521560213",
    role: "Teacher",
    permissions: ["audit_log"],
  },
  {
    id: "user_4",
    firstName: "Sayma Sultana",
    lastName: "Chowdhury",
    jobPosition: "Assistant Professor",
    email: "sayma-iict@sust.edu",
    phone: "+8801920919869",
    role: "Teacher",
    permissions: ["audit_log"],
  },
  {
    id: "user_5",
    firstName: "Dewan Hasib Raza",
    lastName: "Chouhdhury",
    jobPosition: "Assistant Registrar",
    email: "hasibrazachy@gmail.com",
    phone: "+8801712254383",
    role: "Teacher",
    permissions: ["audit_log"],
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
