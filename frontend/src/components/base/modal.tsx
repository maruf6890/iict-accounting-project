"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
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
  /** Swap the default X for your own element. Still needs to trigger close (see note below). */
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
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          style={{ width }}
          className={cn(
            "fixed left-1/2 top-1/2 z-50 max-h-[90vh] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-base bg-overlay p-6 shadow-lg outline-none",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
            className
          )}
        >
          <div className="flex flex-col gap-1 pr-8">
            <DialogPrimitive.Title className="text-color-base font-medium text-ink">
              {title}
            </DialogPrimitive.Title>
            {description && (
              <DialogPrimitive.Description className="text-sm text-color-muted">
                {description}
              </DialogPrimitive.Description>
            )}
          </div>

          {showCloseButton && (
            <DialogPrimitive.Close asChild>
              {closeButton ?? (
                <Button
                  size="icon"
                  variant="ghost"
                  type="button"
                  aria-label="Close"
                  className="absolute right-4 top-4 rounded-md p-1 text-color-base transition-colors hover:bg-subsection hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-4 w-4 " />
                </Button>
              )}
            </DialogPrimitive.Close>
          )}

          {children && <div className="mt-4">{children}</div>}
          {footer && <div className="mt-6 flex justify-end gap-2">{footer}</div>}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
