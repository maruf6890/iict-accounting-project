"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeleteDialog } from "@/components/base/delete-dialog";

interface RemoveButtonProps {
  /** Accessible name and tooltip, e.g. "Remove group". */
  label: string;
  /** What's about to be removed, shown in the confirmation. */
  itemName: string;
  /** Extra detail, e.g. how many rows go with it. */
  contents?: string;
  /** Blank rows are removed without asking. */
  blank: boolean;
  iconSize?: number;
  onRemove: () => void;
}

/** A trash button that asks before removing anything with something in it. */
export function RemoveButton({ label, itemName, contents, blank, iconSize = 14, onRemove }: RemoveButtonProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        title={label}
        aria-label={`${label}: ${itemName}`}
        onClick={() => (blank ? onRemove() : setConfirming(true))}
      >
        <Trash2 size={iconSize} className="text-destructive" />
      </Button>
      <DeleteDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`${label}?`}
        description={`"${itemName}"${contents ? ` and ${contents}` : ""} will be removed. The saved budget doesn't change until you press Save.`}
        confirmLabel="Remove"
        onConfirm={() => {
          setConfirming(false);
          onRemove();
        }}
      />
    </>
  );
}
