import { Suspense } from "react";
import { ChartOfAccountsPage } from "@/components/modules/accounts-head/chart-of-accounts-page";

export default function Page() {
  // The page reads ?fund= from the URL, which needs a Suspense boundary.
  return (
    <Suspense>
      <ChartOfAccountsPage />
    </Suspense>
  );
}
