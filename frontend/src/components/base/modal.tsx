"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "../ui/dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;

  /** Set false to remove the top-right close button entirely. Default true. */
  showCloseButton?: boolean;

  /** Swap the default X for your own close element. */
  closeButton?: React.ReactNode;

  /** CSS width, e.g. "480px", "36rem", "90vw". Default "480px". */
  width?: string;

  className?: string;
}

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  showCloseButton = true,
  closeButton,
  width = "480px",
  className,
}: ModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        style={{ width }}
        className={cn(
          "max-h-[90vh] max-w-[calc(100vw-2rem)]! overflow-y-auto",
          className
        )}
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-color-base text-lg font-medium text-ink">
            {title}
          </DialogTitle>

          {description && (
            <DialogDescription className="text-sm text-color-muted">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>

        {children && <div>{children}</div>}

        {footer && (
          <DialogFooter className="flex flex-row justify-end gap-2 [&_button]:h-7 [&_button]:py-0!">
            {footer}
          </DialogFooter>
        )}

        {showCloseButton && (
          <DialogClose asChild>
            {closeButton ?? (
              <Button
                size="icon"
                variant="ghost"
                type="button"
                aria-label="Close"
                className="absolute right-4 top-4 rounded-md p-1 text-color-base transition-colors hover:bg-subsection hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </DialogClose>
        )}
      </DialogContent>
    </Dialog>
  );
}