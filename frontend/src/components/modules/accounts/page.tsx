import { AccountsPage } from "@/components/accounts";

export default function Page() {
  // Renders with its built-in seed data. Once wired to the API, pass
  // initialUsers from GET /api/users and use onChange (or the individual
  // create/edit/delete handlers) to call POST/PUT/DELETE /api/users.
  return <AccountsPage />;
}
