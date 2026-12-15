"use client";

import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { toBnDigits, toEnDigits } from "./bn";

type InputProps = Omit<ComponentProps<typeof Input>, "value" | "onChange" | "type" | "max">;

/**
 * A number box that takes Bengali or western digits and shows Bengali ones.
 * `value` and `onChange` use western digits, so totals and saving are unchanged.
 */
export function BnNumberInput({
  value,
  onChange,
  max,
  decimals,
  ...props
}: InputProps & {
  value: string;
  onChange: (value: string) => void;
  /** Marked invalid above this. */
  max?: number;
  /** Most digits allowed after the point; any when omitted. */
  decimals?: number;
}) {
  const pattern = decimals === undefined ? /^\d*\.?\d*$/ : new RegExp(`^\\d*\\.?\\d{0,${decimals}}$`);
  const tooBig = max !== undefined && value !== "" && Number(value) > max;
  return (
    <Input
      {...props}
      type="text"
      inputMode="decimal"
      value={toBnDigits(value)}
      aria-invalid={tooBig || undefined}
      onChange={(e) => {
        const text = toEnDigits(e.target.value).replace(/,/g, "");
        if (pattern.test(text)) onChange(text);
      }}
    />
  );
}

/** A text box (e.g. a code) whose digits are shown in Bengali and stored as western ones. */
export function BnTextInput({
  value,
  onChange,
  ...props
}: InputProps & { value: string; onChange: (value: string) => void }) {
  return (
    <Input {...props} value={toBnDigits(value)} onChange={(e) => onChange(toEnDigits(e.target.value))} />
  );
}
