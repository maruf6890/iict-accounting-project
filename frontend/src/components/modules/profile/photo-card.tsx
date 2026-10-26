"use client";

import { useState } from "react";
import { FileUploadField } from "@/components/base/file-upload-field";
import { AppButton } from "@/components/base/AppButton";
import { useSaveStatus } from "./use-save-status";
import { UploadedFile } from "./types";

interface PhotoCardProps {
  currentPhotoUrl?: string | null;
  fallbackInitials: string;
  onSave: (file: File) => void | Promise<void>;
  onRemove: () => void | Promise<void>;
}

export function PhotoCard({ currentPhotoUrl, fallbackInitials, onSave, onRemove }: PhotoCardProps) {
  const [pending, setPending] = useState<UploadedFile[]>([]);
  // Bumped after a save so the uploader clears its picked file.
  const [uploaderKey, setUploaderKey] = useState(0);
  const { status, run } = useSaveStatus();

  // The stored photo is just a URL, not a File, so it's shown as a separate
  // preview and the uploader only handles the *new* pick.
  const previewUrl = pending[0]?.previewUrl ?? currentPhotoUrl;

  const save = async (action: () => void | Promise<void>) => {
    if (await run(action)) {
      setPending([]);
      setUploaderKey((k) => k + 1);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-base bg-surface p-4">
      <div className="text-sm font-semibold text-color-base">Profile Photo</div>

      <div className="flex items-center gap-3">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- served from /uploads, or a local preview
          <img src={previewUrl} alt="Profile" className="h-16 w-16 rounded-full border border-base object-cover" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-inverted text-lg font-medium text-inverted">
            {fallbackInitials}
          </div>
        )}
        <div className="flex-1">
          <FileUploadField
            key={uploaderKey}
            title="Upload new photo"
            subtitle="PNG, JPEG or WebP, up to 2 MB"
            accept="image/png,image/jpeg,image/webp"
            maxSizeMB={2}
            onChange={setPending}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <AppButton
          type="button"
          disabled={pending.length === 0 || status === "saving"}
          loading={status === "saving"}
          onClick={() => pending[0] && save(() => onSave(pending[0].file))}
        >
          Save photo
        </AppButton>
        {currentPhotoUrl && pending.length === 0 && (
          <AppButton type="button" variant="outline" disabled={status === "saving"} onClick={() => save(onRemove)}>
            Remove
          </AppButton>
        )}
        {status === "saved" && <span className="text-xs text-color-muted">Updated</span>}
      </div>
    </div>
  );
}
