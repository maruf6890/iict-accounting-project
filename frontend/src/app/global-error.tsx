"use client";

import * as React from "react";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// Intentionally NOT using Tailwind classes or the design-token system here.
// This file replaces the entire root layout when the layout itself throws —
// so it can't safely assume globals.css, fonts, or providers loaded correctly.
// Plain inline styles keep this screen resilient even if the rest of the
// app's build/CSS pipeline is what broke.
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  React.useEffect(() => {
    // TODO: report to your error monitoring service (Sentry, etc).
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        <div
          style={{
            display: "flex",
            minHeight: "100vh",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "1rem",
            padding: "1rem",
            textAlign: "center",
            fontFamily:
              "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
            background: "#ffffff",
            color: "#111111",
          }}
        >
          <h1 style={{ fontSize: "1.25rem", fontWeight: 600, margin: 0 }}>
            Something went wrong
          </h1>
          <p style={{ maxWidth: 380, fontSize: "0.875rem", color: "#666666", margin: 0 }}>
            The application hit an unexpected error and couldn&apos;t recover. Reloading
            usually fixes this.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              borderRadius: 6,
              padding: "0.5rem 1.25rem",
              fontSize: "0.875rem",
              fontWeight: 500,
              background: "#4f39a3",
              color: "#ffffff",
              border: "none",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
          {error.digest && (
            <p style={{ fontSize: "0.75rem", color: "#999999", margin: 0 }}>
              Error ID: {error.digest}
            </p>
          )}
        </div>
      </body>
    </html>
  );
}
