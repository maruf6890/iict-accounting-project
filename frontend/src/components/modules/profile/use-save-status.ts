"use client";

import { useState } from "react";
import { toast } from "sonner";

export type SaveStatus = "idle" | "saving" | "saved";

/** Runs a save, shows "saved" briefly on success, and a toast on failure. Resolves to whether it worked. */
export function useSaveStatus() {
  const [status, setStatus] = useState<SaveStatus>("idle");

  const run = async (fn: () => void | Promise<void>): Promise<boolean> => {
    setStatus("saving");
    try {
      await fn();
    } catch (err) {
      setStatus("idle");
      toast.error(err instanceof Error ? err.message : "Something went wrong");
      return false;
    }
    setStatus("saved");
    setTimeout(() => setStatus("idle"), 2000);
    return true;
  };

  return { status, run };
}
