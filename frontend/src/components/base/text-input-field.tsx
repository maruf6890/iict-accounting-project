"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type TextInputFieldType = "text" | "textarea" | "email" | "number" | "password";
export type TextInputFieldValue = string | number | undefined | null;

interface TextInputFieldBaseProps {
  /** Field label shown above the box. */
  title: string;
  /** Optional line under the title, above the box. */
  subtitle?: string;
  /** Falls back to a sensible default per `type` if not provided. */
  placeholder?: string;
  /** Shows a red "*" after the title when true. Default false. */
  required?: boolean;
  /** Optional helper/hint text shown under the box. */
  tip?: string;
  /** Validation message; shown in place of the tip, and marks the box invalid. */
  error?: string;
  /** text (default) | textarea | email | number | password */
  type?: TextInputFieldType;
  /** Only used when type="textarea". Default 4. */
  rows?: number;
  /** Accepts string, number, undefined, or null — all normalized for display. */
  value?: TextInputFieldValue;
  /** Receives a clean string/number, or undefined when the field is empty. */
  onChange?: (value: string | number | undefined) => void;
  /** Passed to the input, e.g. "off" or "new-password" to stop the browser filling it in. */
  autoComplete?: string;
  id?: string;
  name?: string;
  disabled?: boolean;
  /** Classes applied to the outer wrapper div. */
  className?: string;
  /** Classes applied to the actual input/textarea element (merged with base field styles). */
  inputClassName?: string;
}

const DEFAULT_PLACEHOLDERS: Record<TextInputFieldType, string> = {
  text: "Enter text",
  textarea: "Enter details",
  email: "name@example.com",
  number: "0",
  password: "••••••••",
};

const ALLOWED_NUMERIC_KEYS = new Set([
  "Backspace",
  "Delete",
  "Tab",
  "Escape",
  "Enter",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
]);

function normalizeValue(value: TextInputFieldValue): string {
  if (value === undefined || value === null) return "";
  return String(value);
}

export function TextInputField({
  title,
  subtitle,
  placeholder,
  required = false,
  tip,
  error,
  type = "text",
  rows = 4,
  value,
  onChange,
  autoComplete,
  id,
  name,
  disabled,
  className,
  inputClassName,
}: TextInputFieldBaseProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const tipId = error || tip ? `${inputId}-tip` : undefined;
  const [showPassword, setShowPassword] = React.useState(false);
  const resolvedPlaceholder = placeholder ?? DEFAULT_PLACEHOLDERS[type];

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (!onChange) return;
    const raw = e.target.value;

    if (type === "number") {
      if (raw === "" || raw === "-") {
        onChange(undefined);
        return;
      }
      const parsed = Number(raw);
      onChange(Number.isNaN(parsed) ? undefined : parsed);
      return;
    }

    onChange(raw === "" ? undefined : raw);
  };

  // Number fields: block any keystroke that isn't a digit, a single
  // leading "-", a single ".", or a navigation/edit key.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (type !== "number") return;
    if (ALLOWED_NUMERIC_KEYS.has(e.key)) return;
    if ((e.ctrlKey || e.metaKey) && ["a", "c", "v", "x", "z"].includes(e.key.toLowerCase())) {
      return;
    }

    const current = e.currentTarget;
    const isDigit = /^[0-9]$/.test(e.key);
    const isMinus =
      e.key === "-" && !current.value.includes("-") && current.selectionStart === 0;
    const isDecimal = e.key === "." && !current.value.includes(".");

    if (!isDigit && !isMinus && !isDecimal) {
      e.preventDefault();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (type !== "number") return;
    const pasted = e.clipboardData.getData("text");
    if (!/^-?\d*\.?\d*$/.test(pasted)) {
      e.preventDefault();
    }
  };

  const fieldClassName = cn(
    "border-base hover:border-hover focus-visible:border-hover focus-visible:outline-none focus-visible:ring-0",
    // The textarea grows with its content, so it needs a real multi-line minimum height.
    type === "textarea" ? "min-h-24 resize-y" : "min-h-[36px]",
    inputClassName
  );

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {title}
          {required && <span className="text-destructive"> *</span>}
        </label>
        {subtitle && <span className="text-xs text-ink">{subtitle}</span>}
      </div>

      {type === "textarea" ? (
        <Textarea
          id={inputId}
          name={name}
          rows={rows}
          placeholder={resolvedPlaceholder}
          required={required}
          disabled={disabled}
          value={normalizeValue(value)}
          onChange={handleChange}
          aria-required={required}
          aria-describedby={tipId}
          aria-invalid={!!error}
          className={fieldClassName}
        />
      ) : (
        <div className="relative">
        <Input
          id={inputId}
          name={name}
          type={type === "number" ? "text" : type === "password" && showPassword ? "text" : type}
          autoComplete={autoComplete}
          inputMode={type === "number" ? "numeric" : undefined}
          placeholder={resolvedPlaceholder}
          required={required}
          disabled={disabled}
          value={normalizeValue(value)}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          aria-required={required}
          aria-describedby={tipId}
          aria-invalid={!!error}
          className={cn(fieldClassName, type === "password" && "pr-10")}
        />
        {type === "password" && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            disabled={disabled}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-ink disabled:opacity-50"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
        </div>
      )}

      {(error || tip) && (
        <span id={tipId} className={cn("text-xs", error ? "text-destructive" : "text-ink")}>
          {error || tip}
        </span>
      )}
    </div>
  );
}
