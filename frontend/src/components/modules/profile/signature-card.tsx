"use client";

import { useState } from "react";
import { FileUploadField } from "@/components/base/file-upload-field";
import { AppButton } from "@/components/base/AppButton";
import { useSaveStatus } from "./use-save-status";
import { UploadedFile } from "./types";

interface SignatureCardProps {
  currentSignatureUrl?: string | null;
  onSave: (file: File) => void | Promise<void>;
  onRemove: () => void | Promise<void>;
}

export function SignatureCard({ currentSignatureUrl, onSave, onRemove }: SignatureCardProps) {
  const [pending, setPending] = useState<UploadedFile[]>([]);
  // Bumped after a save so the uploader clears its picked file.
  const [uploaderKey, setUploaderKey] = useState(0);
  const { status, run } = useSaveStatus();

  const previewUrl = pending[0]?.previewUrl ?? currentSignatureUrl;

  const save = async (action: () => void | Promise<void>) => {
    if (await run(action)) {
      setPending([]);
      setUploaderKey((k) => k + 1);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-base bg-surface p-4">
      <div className="text-sm font-semibold text-color-base">Signature</div>
      <p className="text-xs text-color-muted">Used on approved bills and signed budget documents.</p>

      <div className="flex h-20 w-full items-center justify-center rounded-md border border-dashed border-base bg-section">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- served from /uploads, or a local preview
          <img src={previewUrl} alt="Signature" className="max-h-16 object-contain" />
        ) : (
          <span className="text-xs text-color-muted">No signature uploaded</span>
        )}
      </div>

      <FileUploadField
        key={uploaderKey}
        title="Upload new signature"
        subtitle="PNG, JPEG or WebP, up to 2 MB"
        accept="image/png,image/jpeg,image/webp"
        maxSizeMB={2}
        onChange={setPending}
      />

      <div className="flex items-center gap-2">
        <AppButton
          type="button"
          disabled={pending.length === 0 || status === "saving"}
          loading={status === "saving"}
          onClick={() => pending[0] && save(() => onSave(pending[0].file))}
        >
          Save signature
        </AppButton>
        {currentSignatureUrl && pending.length === 0 && (
          <AppButton type="button" variant="outline" disabled={status === "saving"} onClick={() => save(onRemove)}>
            Remove
          </AppButton>
        )}
        {status === "saved" && <span className="text-xs text-color-muted">Updated</span>}
      </div>
    </div>
  );
}
