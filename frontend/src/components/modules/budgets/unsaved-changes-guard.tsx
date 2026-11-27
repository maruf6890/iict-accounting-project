"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DeleteDialog } from "@/components/base/delete-dialog";

/**
 * While `active`, warns before the tab is closed or reloaded, and asks before a
 * link inside the app (Back, sidebar) leaves the page. The browser's own
 * back/forward buttons can't be intercepted here.
 */
export function UnsavedChangesGuard({ active }: { active: boolean }) {
  const router = useRouter();
  const [destination, setDestination] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;

    const warn = (e: BeforeUnloadEvent) => e.preventDefault();

    // Capture phase: runs before Next's <Link>, which skips navigation once the click is cancelled.
    const intercept = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      e.preventDefault();
      setDestination(url.pathname + url.search + url.hash);
    };

    window.addEventListener("beforeunload", warn);
    window.addEventListener("click", intercept, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("click", intercept, true);
    };
  }, [active]);

  return (
    <DeleteDialog
      open={!!destination}
      onOpenChange={(open) => !open && setDestination(null)}
      title="Leave without saving?"
      description="Your changes to this budget haven't been saved and will be lost."
      confirmLabel="Discard changes"
      cancelLabel="Keep editing"
      onConfirm={() => {
        const next = destination;
        setDestination(null);
        if (next) router.push(next);
      }}
    />
  );
}
