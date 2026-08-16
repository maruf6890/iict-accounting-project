"use client";

import * as React from "react";
import { AlertTriangle } from "lucide-react";
import { StatusScreen } from "@/components/system/status-screen";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorPageProps) {
  React.useEffect(() => {
    // TODO: report to your error monitoring service (Sentry, etc).
    console.error(error);
  }, [error]);

  return (
    <StatusScreen
      code="Error"
      icon={<AlertTriangle className="h-6 w-6 text-destructive" />}
      title="Something went wrong"
      description="An unexpected error occurred. You can try again, or head back to the dashboard."
      primaryAction={{ label: "Try again", onClick: reset }}
      secondaryAction={{ label: "Back to dashboard", href: "/" }}
      details={error.digest ? `Error ID: ${error.digest}` : undefined}
    />
  );
}
