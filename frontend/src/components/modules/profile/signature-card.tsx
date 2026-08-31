"use client";

import { useState } from "react";
import { FileUploadField } from "@/components/base/file-upload-field";
import { Button } from "@/components/ui/button";
import { UploadedFile } from "@/components/accounts";
import { useSaveStatus } from "./use-save-status";
import { AppButton } from "@/components/base/AppButton";

interface SignatureCardProps {
  currentSignatureUrl?: string;
  onSave: (file: UploadedFile | null) => void | Promise<void>;
}

export function SignatureCard({ currentSignatureUrl, onSave }: SignatureCardProps) {
  const [pending, setPending] = useState<UploadedFile[]>([]);
  const { status, run } = useSaveStatus();

  const previewUrl = pending[0]?.previewUrl ?? currentSignatureUrl;

  return (
    <div className="space-y-3 rounded-xl border border-base bg-surface p-4">
      <div className="text-sm font-semibold text-color-base">Signature</div>
      <p className="text-xs text-color-muted">
        Used on approved bills and signed budget documents.
      </p>

      <div className="flex h-20 w-full items-center justify-center rounded-md border border-dashed border-base bg-section">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- preview URLs are blob: URLs
          <img src={previewUrl} alt="Signature" className="max-h-16 object-contain" />
        ) : (
          <span className="text-xs text-color-muted">No signature uploaded</span>
        )}
      </div>

      <FileUploadField title="Upload new signature" accept="image/*" onChange={setPending} />

      <div className="flex items-center gap-2">
        {/* <Button
          type="button"
          disabled={pending.length === 0 || status === "saving"}
          onClick={() => run(() => onSave(pending[0] ?? null))}
        >
          {status === "saving" ? "Uploading..." : "Save signature"}
        </Button> */}
        <AppButton
          type="button"
          disabled={pending.length === 0 || status === "saving"}
          loading={status === "saving"}
          onClick={() => run(() => onSave(pending[0] ?? null))}
        >
          Save signature
        </AppButton>
        {status === "saved" && <span className="text-xs text-color-muted">Updated</span>}
      </div>
    </div>
  );
}
