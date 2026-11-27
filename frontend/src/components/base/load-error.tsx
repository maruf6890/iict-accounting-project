"use client";

import { Loader2, RotateCw, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { AppButton } from "@/components/base/AppButton";
import { ApiError } from "@/lib/api";

/** Shown in place of content that couldn't be loaded, so it isn't mistaken for "nothing there". */
export function LoadError({ error, onRetry }: { error: unknown; onRetry: () => void | Promise<unknown> }) {
  const [retrying, setRetrying] = useState(false);
  const forbidden = error instanceof ApiError && error.status === 403;
  const message = error instanceof Error ? error.message : "Something went wrong";

  return (
    <div role="alert" className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-base bg-surface px-6 py-10 text-center">
      <TriangleAlert className="h-6 w-6 text-destructive" aria-hidden="true" />
      <p className="text-sm font-medium text-color-base">
        {forbidden ? "You don't have access to this" : "Couldn't load this"}
      </p>
      <p className="max-w-md text-sm text-color-muted">
        {forbidden ? "Ask an administrator if you need this permission." : message}
      </p>
      {!forbidden && (
        <AppButton
          type="button"
          variant="outline"
          disabled={retrying}
          onClick={async () => {
            setRetrying(true);
            try {
              await onRetry();
            } finally {
              setRetrying(false);
            }
          }}
        >
          {retrying ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCw className="h-4 w-4" />}
          Try again
        </AppButton>
      )}
    </div>
  );
}
