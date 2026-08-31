"use client";

import * as React from "react";
import { Calendar as CalendarIcon, Clock } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export type DateTimeFieldMode = "both" | "date" | "time";

interface DateTimeFieldProps {
  title: string;
  subtitle?: string;
  required?: boolean;
  tip?: string;
  /** "both" (default) shows a calendar + time row, "date" only the calendar, "time" only a time input. */
  mode?: DateTimeFieldMode;
  /** Earliest selectable date (inclusive). Ignored when mode="time". */
  minDate?: Date;
  /** Latest selectable date (inclusive). Ignored when mode="time". */
  maxDate?: Date;
  /** Individual dates to block out on top of the min/max range. */
  disabledDates?: Date[];
  placeholder?: string;
  /**
   * mode="time" → value/onChange use a "HH:mm" string.
   * mode="date" | "both" → value/onChange use a Date object (an ISO/parseable
   * date string is also accepted and will be coerced).
   */
  value?: Date | string;
  onChange?: (value: Date | string | undefined) => void;
  id?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
}

function toTimeInputValue(d: Date): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function formatDate(d: Date) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

function formatTime(d: Date) {
  return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Accepts a Date instance OR a parseable date string and returns a valid Date, else undefined.
 *
 * Date-only strings ("YYYY-MM-DD") are parsed as LOCAL midnight rather than
 * handed to `new Date()`. The spec mandates that `new Date("YYYY-MM-DD")` is
 * parsed as UTC midnight, which rolls back to the previous day once
 * converted to local time in any timezone behind UTC — e.g. selecting the
 * 5th, having it serialized as a bare date string, and having it come back
 * displaying as the 4th.
 */
function coerceDate(value: Date | string | undefined): Date | undefined {
  if (!value) return undefined;
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? undefined : value;
  }
  const dateOnlyMatch = DATE_ONLY_RE.exec(value);
  if (dateOnlyMatch) {
    const [, y, m, d] = dateOnlyMatch;
    const local = new Date(Number(y), Number(m) - 1, Number(d));
    return isNaN(local.getTime()) ? undefined : local;
  }
  const parsed = new Date(value);
  return isNaN(parsed.getTime()) ? undefined : parsed;
}

export function DateTimeField({
  title,
  subtitle,
  required = false,
  tip,
  mode = "both",
  minDate,
  maxDate,
  disabledDates,
  placeholder,
  value,
  onChange,
  id,
  name,
  disabled,
  className,
}: DateTimeFieldProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const [open, setOpen] = React.useState(false);

  const dateValue = mode !== "time" ? coerceDate(value) : undefined;
  const timeStringValue = mode === "time" && typeof value === "string" ? value : "";

  // Key the sync off a stable primitive (timestamp), not object identity,
  // so an inline `new Date(...)` from the parent doesn't reset local
  // in-progress selection on every unrelated re-render.
  const dateTimestamp = dateValue?.getTime();

  const [pendingDate, setPendingDate] = React.useState<Date | undefined>(dateValue);
  const [pendingTime, setPendingTime] = React.useState<string>(
    dateValue ? toTimeInputValue(dateValue) : ""
  );

  // Sync local pending state to the controlled `value` prop during render
  // (React's recommended pattern for "adjust state when a prop changes")
  // instead of in an effect, which would call setState after the initial
  // render and cause an extra, avoidable cascading render.
  const [prevTimestamp, setPrevTimestamp] = React.useState(dateTimestamp);
  if (dateTimestamp !== prevTimestamp) {
    setPrevTimestamp(dateTimestamp);
    setPendingDate(dateValue);
    setPendingTime(dateValue ? toTimeInputValue(dateValue) : "");
  }

  // react-day-picker accepts an array of matchers: Date, {before}, {after}, or a predicate.
  type DateMatcher = Date | { before: Date } | { after: Date };
  const disabledMatcher = React.useMemo<DateMatcher[] | undefined>(() => {
    const matchers: DateMatcher[] = [];
    if (minDate) matchers.push({ before: minDate });
    if (maxDate) matchers.push({ after: maxDate });
    if (disabledDates?.length) matchers.push(...disabledDates);
    return matchers.length ? matchers : undefined;
  }, [minDate, maxDate, disabledDates]);

  const startMonth = React.useMemo(() => minDate || new Date(new Date().getFullYear() - 10, 0), [minDate]);
  const endMonth = React.useMemo(() => maxDate || new Date(new Date().getFullYear() + 10, 11), [maxDate]);

  const resolvedPlaceholder =
    placeholder ?? (mode === "time" ? "Select time" : mode === "date" ? "Select date" : "Select date & time");

  // ---- Time-only mode: plain native time input, no popover needed ----
  if (mode === "time") {
    return (
      <div className={cn("flex flex-col gap-1.5", className)}>
        <div className="flex flex-col gap-0.5">
          <label htmlFor={inputId} className="text-sm font-medium text-ink">
            {title}
            {required && <span className="text-destructive"> *</span>}
          </label>
          {subtitle && <span className="text-xs text-ink">{subtitle}</span>}
        </div>
        <div className="relative">
          <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink" />
          <input
            id={inputId}
            name={name}
            type="time"
            required={required}
            disabled={disabled}
            value={timeStringValue}
            onChange={(e) => onChange?.(e.target.value || undefined)}
            className="flex h-9 w-full rounded-md border border-base bg-surface py-2 pl-9 pr-3 text-sm text-ink hover:border-hover focus-visible:border-hover focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>
        {tip && <span className="text-xs text-ink">{tip}</span>}
      </div>
    );
  }

  // ---- "date" or "both" mode ----
  const handleDaySelect = (day: Date | undefined) => {
    setPendingDate(day);
    if (mode === "date") {
      onChange?.(day);
      setOpen(false);
    }
  };

  const handleDone = () => {
    if (!pendingDate) {
      onChange?.(undefined);
      setOpen(false);
      return;
    }
    if (mode === "both" && pendingTime) {
      const [h, m] = pendingTime.split(":").map(Number);
      const merged = new Date(pendingDate);
      merged.setHours(h, m, 0, 0);
      onChange?.(merged);
    } else {
      onChange?.(pendingDate);
    }
    setOpen(false);
  };

  const displayText = dateValue
    ? mode === "both"
      ? `${formatDate(dateValue)} · ${formatTime(dateValue)}`
      : formatDate(dateValue)
    : null;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {title}
          {required && <span className="text-destructive"> *</span>}
        </label>
        {subtitle && <span className="text-xs text-ink">{subtitle}</span>}
      </div>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id={inputId}
            name={name}
            type="button"
            disabled={disabled}
            className="flex h-9 w-full items-center gap-2 rounded-md border border-base bg-surface px-3 py-2 text-left text-sm text-ink hover:border-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CalendarIcon className="h-4 w-4 shrink-0 text-ink" />
            <span className={cn(!displayText && "text-ink")}>{displayText ?? resolvedPlaceholder}</span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto space-y-3 border-base bg-overlay p-3">
          <Calendar
            mode="single"
            selected={pendingDate}
            onSelect={handleDaySelect}
            disabled={disabledMatcher}
            defaultMonth={pendingDate}
            autoFocus
            captionLayout="dropdown"
            startMonth={startMonth}
            endMonth={endMonth}
          />
          {mode === "both" && (
            <div className="flex items-center gap-2 border-t border-base pt-3">
              <Clock className="h-4 w-4 shrink-0 text-ink" />
              <input
                type="time"
                value={pendingTime}
                onChange={(e) => setPendingTime(e.target.value)}
                className="h-9 flex-1 rounded-md border border-base bg-surface px-2 py-1 text-sm text-ink hover:border-hover focus-visible:border-hover focus-visible:outline-none"
              />
              <button
                type="button"
                onClick={handleDone}
                className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                Done
              </button>
            </div>
          )}
        </PopoverContent>
      </Popover>

      {tip && <span className="text-xs text-ink">{tip}</span>}
    </div>
  );
}