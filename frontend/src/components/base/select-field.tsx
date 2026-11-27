"use client";

import * as React from "react";
import { Check, ChevronsUpDown, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AppButton } from "./AppButton";

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

interface SelectFieldProps {
  title: string;
  subtitle?: string;
  required?: boolean;
  tip?: string;
  /** Validation message, shown under the box in place of the tip. */
  error?: string;
  placeholder?: string;
  options: SelectOption[];
  /** Renders as a searchable multi-select with removable badges. */
  multiple?: boolean;
  /** Adds a search box even for single-select. Multi-select is always searchable. */
  searchable?: boolean;
  /** string for single-select, string[] for multiple. */
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  id?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
}

export function SelectField({
  title,
  subtitle,
  required = false,
  tip,
  error,
  placeholder,
  options,
  multiple = false,
  searchable = false,
  value,
  onChange,
  id,
  name,
  disabled,
  className,
}: SelectFieldProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const [open, setOpen] = React.useState(false);

  const resolvedPlaceholder =
    placeholder ?? (multiple ? "Select options" : "Select an option");
  const selectedValues = multiple && Array.isArray(value) ? value : [];
  const singleValue = !multiple && typeof value === "string" ? value : undefined;
  const useCombobox = multiple || searchable;

  const toggleValue = (val: string) => {
    if (!multiple) {
      onChange?.(val);
      setOpen(false);
      return;
    }
    const next = selectedValues.includes(val)
      ? selectedValues.filter((v) => v !== val)
      : [...selectedValues, val];
    onChange?.(next);
  };

  const removeValue = (val: string, e: React.SyntheticEvent) => {
    e.stopPropagation();
    onChange?.(selectedValues.filter((v) => v !== val));
  };

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {title}
          {required && <span className="text-destructive"> *</span>}
        </label>
        {subtitle && <span className="text-xs text-ink">{subtitle}</span>}
      </div>

      {useCombobox ? (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <AppButton
              id={inputId}
              name={name}
              type="button"
              disabled={disabled}
              className="flex w-full items-center justify-between gap-2 rounded-md border border-base bg-surface px-3 py-2 text-sm text-ink hover:border-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              <div className="flex flex-1 flex-wrap gap-1">
                {multiple && selectedValues.length > 0 ? (
                  selectedValues.map((val) => {
                    const opt = options.find((o) => o.value === val);
                    return (
                      <Badge key={val} variant="secondary" className="flex items-center gap-1">
                        {opt?.label ?? val}
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => removeValue(val, e)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") removeValue(val, e);
                          }}
                          className="rounded-full hover:bg-subsection"
                        >
                          <X className="h-3 w-3" />
                        </span>
                      </Badge>
                    );
                  })
                ) : !multiple && singleValue ? (
                  <span>{options.find((o) => o.value === singleValue)?.label ?? singleValue}</span>
                ) : (
                  <span className="text-ink">{resolvedPlaceholder}</span>
                )}
              </div>
              <ChevronsUpDown className="h-4 w-4 shrink-0 text-ink" />
            </AppButton>
          </PopoverTrigger>
          <PopoverContent className="w-[--radix-popover-trigger-width] border-base bg-overlay p-0">
            <Command>
              <CommandInput placeholder="Search..." />
              <CommandList>
                <CommandEmpty>No results found.</CommandEmpty>
                <CommandGroup>
                  {options.map((opt) => {
                    const isSelected = multiple
                      ? selectedValues.includes(opt.value)
                      : singleValue === opt.value;
                    return (
                      <CommandItem
                        key={opt.value}
                        disabled={opt.disabled}
                        onSelect={() => toggleValue(opt.value)}
                        className="cursor-pointer"
                      >
                        <Check className={cn("mr-2 h-4 w-4", isSelected ? "opacity-100" : "opacity-0")} />
                        {opt.label}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      ) : (
        <Select value={singleValue} onValueChange={(val) => onChange?.(val)} disabled={disabled} name={name}>
          <SelectTrigger id={inputId} className="border-base hover:border-hover">
            <SelectValue placeholder={resolvedPlaceholder} />
          </SelectTrigger>
          <SelectContent className="border-base bg-overlay">
            {options.map((opt) => (
              <SelectItem key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {(error || tip) && (
        <span className={cn("text-xs", error ? "text-destructive" : "text-ink")}>{error || tip}</span>
      )}
    </div>
  );
}
