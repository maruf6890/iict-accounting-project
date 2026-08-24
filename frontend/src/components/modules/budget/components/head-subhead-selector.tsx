"use client";

import { useMemo } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { HeadConfig } from "@/lib/types/budget";

interface HeadSubheadSelectorProps {
  heads: HeadConfig[];
  selectedHeadCode: string | null;
  selectedSubheadCode: string | null;
  onHeadChange: (headCode: string) => void;
  onSubheadChange: (subheadCode: string) => void;
}

export function HeadSubheadSelector({
  heads,
  selectedHeadCode,
  selectedSubheadCode,
  onHeadChange,
  onSubheadChange,
}: HeadSubheadSelectorProps) {
  const selectedHead = useMemo(
    () => heads.find((head) => head.code === selectedHeadCode) ?? null,
    [heads, selectedHeadCode]
  );

  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      <div className="flex-1">
        <label className="mb-1.5 block text-xs text-muted-foreground">
          Head
        </label>
        <Select
          value={selectedHeadCode ?? undefined}
          onValueChange={(headCode) => onHeadChange(headCode)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a head" />
          </SelectTrigger>
          <SelectContent>
            {heads.map((head) => (
              <SelectItem key={head.code} value={head.code}>
                {head.code} · {head.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1">
        <label className="mb-1.5 block text-xs text-muted-foreground">
          Sub-head
        </label>
        <Select
          value={selectedSubheadCode ?? undefined}
          onValueChange={onSubheadChange}
          disabled={!selectedHead}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a sub-head" />
          </SelectTrigger>
          <SelectContent>
            {selectedHead?.subheads.map((subhead) => (
              <SelectItem key={subhead.code} value={subhead.code}>
                {subhead.code} · {subhead.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
