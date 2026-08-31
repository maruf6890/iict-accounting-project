import { ChartOfAccountsPage } from "@/components/chart-of-accounts";

export default function Page() {
  // Renders with the seed data generated from the uploaded GL index JSON.
  // Once wired to the API, pass initialAccounts from GET /api/accounts and
  // use onChange to sync creates/edits/deletes back (or replace the local
  // handlers in ChartOfAccountsPage with direct POST/PUT/DELETE calls).
  return <ChartOfAccountsPage />;
}
