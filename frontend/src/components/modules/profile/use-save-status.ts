"use client";

import { useState } from "react";

export type SaveStatus = "idle" | "saving" | "saved";

export function useSaveStatus() {
  const [status, setStatus] = useState<SaveStatus>("idle");

  const run = async (fn: () => void | Promise<void>) => {
    setStatus("saving");
    await fn();
    setStatus("saved");
    setTimeout(() => setStatus("idle"), 2000);
  };

  return { status, run };
}
