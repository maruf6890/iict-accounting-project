"use client";

import * as React from "react";
import {
  UploadCloud,
  X,
  File as FileIcon,
  FileText,
  FileSpreadsheet,
  FileArchive,
  FileVideo,
  FileAudio,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface UploadedFile {
  id: string;
  file: File;
  /** Object URL, set only for image files. Revoked automatically on removal/unmount. */
  previewUrl?: string;
}

interface FileUploadFieldProps {
  title: string;
  subtitle?: string;
  required?: boolean;
  /** Extra hint text shown under the dropzone, below the accepted-types line. */
  tip?: string;
  /** e.g. "image/*,.pdf,.docx". Leave empty to accept anything. */
  accept?: string;
  multiple?: boolean;
  /** Only relevant when multiple is true. */
  maxFiles?: number;
  maxSizeMB?: number;
  /** Used as the initial file list. The component manages state internally after that — file inputs can't be truly controlled by React. */
  value?: UploadedFile[];
  onChange?: (files: UploadedFile[]) => void;
  id?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const size = bytes / Math.pow(1024, i);
  return `${i === 0 ? size : size.toFixed(1)} ${units[i]}`;
}

function getFileIcon(file: File) {
  const type = file.type;
  const name = file.name.toLowerCase();
  if (type.startsWith("video/")) return FileVideo;
  if (type.startsWith("audio/")) return FileAudio;
  if (type === "application/pdf" || name.endsWith(".pdf")) return FileText;
  if (/\.(xlsx|xls|csv)$/.test(name)) return FileSpreadsheet;
  if (/\.(zip|rar|7z|tar|gz)$/.test(name)) return FileArchive;
  if (type.startsWith("text/") || /\.(doc|docx|txt|md)$/.test(name)) return FileText;
  return FileIcon;
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  const patterns = accept.split(",").map((p) => p.trim()).filter(Boolean);
  if (patterns.length === 0) return true;
  const name = file.name.toLowerCase();

  return patterns.some((pattern) => {
    if (pattern.startsWith(".")) return name.endsWith(pattern.toLowerCase());
    if (pattern.endsWith("/*")) return file.type.startsWith(pattern.slice(0, -1));
    return file.type === pattern;
  });
}

function humanizeAccept(accept?: string): string {
  if (!accept) return "Any file type";
  return accept
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      if (p.startsWith(".")) return p.slice(1).toUpperCase();
      if (p.endsWith("/*")) return `${p.slice(0, -2)}s`;
      return p.split("/")[1]?.toUpperCase() ?? p;
    })
    .join(", ");
}

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function FileUploadField({
  title,
  subtitle,
  required = false,
  tip,
  accept,
  multiple = false,
  maxFiles,
  maxSizeMB,
  value,
  onChange,
  id,
  name,
  disabled,
  className,
}: FileUploadFieldProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;

  const [files, setFiles] = React.useState<UploadedFile[]>(value ?? []);
  const [error, setError] = React.useState<string | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const dragCounter = React.useRef(0);
  const filesRef = React.useRef(files);
  filesRef.current = files;

  // Revoke every remaining object URL on unmount only.
  React.useEffect(() => {
    return () => {
      filesRef.current.forEach((f) => {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      });
    };
  }, []);

  const commit = (next: UploadedFile[]) => {
    setFiles(next);
    onChange?.(next);
  };

  const addFiles = (incoming: FileList | File[]) => {
    setError(null);
    const incomingArr = Array.from(incoming);
    const accepted: UploadedFile[] = [];
    let rejection: string | null = null;

    for (const file of incomingArr) {
      if (!matchesAccept(file, accept)) {
        rejection = `"${file.name}" isn't an accepted file type.`;
        continue;
      }
      if (maxSizeMB && file.size > maxSizeMB * 1024 * 1024) {
        rejection = `"${file.name}" is over the ${maxSizeMB}MB limit.`;
        continue;
      }
      accepted.push({
        id: makeId(),
        file,
        previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
      });
    }

    let next = multiple ? [...files, ...accepted] : accepted.slice(0, 1);

    if (multiple && maxFiles && next.length > maxFiles) {
      rejection = `Only ${maxFiles} file${maxFiles === 1 ? "" : "s"} allowed — extra files were skipped.`;
      // Revoke previews for files being dropped past the limit.
      next.slice(maxFiles).forEach((f) => f.previewUrl && URL.revokeObjectURL(f.previewUrl));
      next = next.slice(0, maxFiles);
    }

    if (!multiple && files.length > 0 && accepted.length > 0) {
      // Replacing a single file — revoke the old preview.
      files.forEach((f) => f.previewUrl && URL.revokeObjectURL(f.previewUrl));
    }

    if (rejection) setError(rejection);
    commit(next);
  };

  const removeFile = (fileId: string) => {
    const target = files.find((f) => f.id === fileId);
    if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
    commit(files.filter((f) => f.id !== fileId));
  };

  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current += 1;
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current -= 1;
    if (dragCounter.current <= 0) {
      dragCounter.current = 0;
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current = 0;
    setIsDragging(false);
    if (disabled) return;
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
  };

  const handlePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) addFiles(e.target.files);
    e.target.value = ""; // allow re-selecting the same file later
  };

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {title}
          {required && <span className="text-destructive"> *</span>}
        </label>
        {subtitle && <span className="text-xs text-muted-foreground">{subtitle}</span>}
      </div>

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openPicker();
          }
        }}
        onDragEnter={handleDragEnter}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-base bg-section px-6 py-8 text-center transition-colors",
          isDragging && "border-hover bg-subsection",
          disabled && "pointer-events-none cursor-not-allowed opacity-50"
        )}
      >
        <UploadCloud className="h-8 w-8 text-muted-foreground" />
        <div className="text-sm text-ink">
          <span className="font-medium">Click to upload</span> or drag and drop
        </div>
        <div className="text-xs text-muted-foreground">
          {humanizeAccept(accept)}
          {maxSizeMB ? ` · Up to ${maxSizeMB}MB` : ""}
          {multiple && maxFiles ? ` · Up to ${maxFiles} files` : ""}
        </div>
        <input
          ref={inputRef}
          id={inputId}
          name={name}
          type="file"
          className="hidden"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={handlePickerChange}
        />
      </div>

      {error && <span className="text-xs text-destructive">{error}</span>}

      {files.length > 0 && (
        <div className="flex flex-col gap-2">
          {files.map((entry) => {
            const Icon = getFileIcon(entry.file);
            return (
              <div
                key={entry.id}
                className="flex items-center gap-3 rounded-md border border-base bg-surface px-3 py-2"
              >
                {entry.previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={entry.previewUrl}
                    alt={entry.file.name}
                    className="h-10 w-10 shrink-0 rounded object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-subsection">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                )}
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm text-ink">{entry.file.name}</span>
                  <span className="text-xs text-muted-foreground">{formatBytes(entry.file.size)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(entry.id)}
                  className="shrink-0 rounded p-1 text-muted-foreground hover:bg-subsection hover:text-ink"
                  aria-label={`Remove ${entry.file.name}`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tip && <span className="text-xs text-muted-foreground">{tip}</span>}
    </div>
  );
}
