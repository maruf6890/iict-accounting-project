"use client";

import { useState } from "react";
import { FileUploadField } from "@/components/base/file-upload-field";
import { Button } from "@/components/ui/button";
import { UploadedFile } from "@/components/accounts";
import { useSaveStatus } from "./use-save-status";
import { AppButton } from "@/components/base/AppButton";

interface PhotoCardProps {
  currentPhotoUrl?: string;
  fallbackInitials: string;
  onSave: (file: UploadedFile | null) => void | Promise<void>;
}

export function PhotoCard({ currentPhotoUrl, fallbackInitials, onSave }: PhotoCardProps) {
  const [pending, setPending] = useState<UploadedFile[]>([]);
  const { status, run } = useSaveStatus();

  // FileUploadField's `value` prop only seeds an *initial* list with real
  // File objects (per the base component guide) — a persisted photo from
  // the server is just a URL, not a File, so it can't be seeded into the
  // uploader directly. Showing the current photo as a separate read-only
  // preview and letting the field handle only the *new* upload sidesteps
  // that cleanly.
  const previewUrl = pending[0]?.previewUrl ?? currentPhotoUrl;

  return (
    <div className="space-y-3 rounded-xl border border-base bg-surface p-4">
      <div className="text-sm font-semibold text-color-base">Profile Photo</div>

      <div className="flex items-center gap-3">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- preview URLs are blob: URLs
          <img
            src={previewUrl}
            alt="Profile"
            className="h-16 w-16 rounded-full border border-base object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-inverted text-lg font-medium text-inverted">
            {fallbackInitials}
          </div>
        )}
        <div className="flex-1">
          <FileUploadField title="Upload new photo" accept="image/*" onChange={setPending} />
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* <Button
          type="button"
          disabled={pending.length === 0 || status === "saving"}
          onClick={() => run(() => onSave(pending[0] ?? null))}
        >
          {status === "saving" ? "Uploading..." : "Save photo"}
        </Button> */}
        <AppButton
          type="button"
          disabled={pending.length === 0 || status === "saving"}
          loading={status === "saving"}
          onClick={() => run(() => onSave(pending[0] ?? null))}
        >
          Save photo
        </AppButton>
        {status === "saved" && <span className="text-xs text-color-muted">Updated</span>}
      </div>
    </div>
  );
}
