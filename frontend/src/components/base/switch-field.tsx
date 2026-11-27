"use client";

import * as React from "react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface SwitchFieldProps {
  title: string;
  subtitle?: string;
  required?: boolean;
  tip?: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  id?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
}

export function SwitchField({
  title,
  subtitle,
  required = false,
  tip,
  checked = false,
  onChange,
  id,
  name,
  disabled,
  className,
}: SwitchFieldProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <label htmlFor={inputId} className="text-sm font-medium text-ink">
            {title}
            {required && <span className="text-destructive"> *</span>}
          </label>
          {subtitle && <span className="text-xs text-muted-foreground">{subtitle}</span>}
        </div>
        <Switch
          id={inputId}
          name={name}
          checked={checked}
          disabled={disabled}
          onCheckedChange={onChange}
        />
      </div>
      {tip && <span className="text-xs text-muted-foreground">{tip}</span>}
    </div>
  );
}
