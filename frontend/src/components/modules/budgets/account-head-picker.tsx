"use client";

import { useEffect, useMemo, useState } from "react";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { accountHeadApi, fundApi, type AccountHead } from "@/lib/api";
import { cn } from "@/lib/utils";

type HeadType = "income" | "expense";

type HeadLevel = "head" | "group";

// Every card on the page shares one request per account type.
const cache = new Map<HeadType, Promise<AccountHead[]>>();

function loadHeads(type: HeadType): Promise<AccountHead[]> {
  let pending = cache.get(type);
  if (!pending) {
    pending = fundApi
      .list()
      .then((funds) => Promise.all(funds.filter((f) => f.isActive).map((f) => accountHeadApi.listByFund(f.id))))
      .then((lists) => lists.flat().filter((h) => h.accountType === type && h.isActive));
    pending.catch(() => cache.delete(type)); // let the next attempt retry
    cache.set(type, pending);
  }
  return pending;
}

const byCode = (a: AccountHead, b: AccountHead) =>
  (a.code ?? "").localeCompare(b.code ?? "", undefined, { numeric: true });

/**
 * "head": the leaf account heads (categories pick these).
 * "group": the top-level groups under Income / Expenditure (101-200, ক ...),
 * which are what a budget group is named after.
 */
function pickable(all: AccountHead[], level: HeadLevel): AccountHead[] {
  if (level === "head") return all.filter((h) => !h.isGroup).sort(byCode);
  const parentOf = new Map(all.map((h) => [h.id, h.parentId]));
  return all
    .filter((h) => h.isGroup && h.parentId && parentOf.get(h.parentId) === null)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

/** The name printed on the budget: Bengali when the head has one. */
export const headDisplayName = (head: AccountHead) => head.nameBn?.trim() || head.nameEn;

const MAX_SUGGESTIONS = 50;

interface AccountHeadPickerProps {
  type: HeadType;
  /** Suggest leaf account heads (default) or the top-level groups. */
  level?: HeadLevel;
  /** The name as typed or picked. */
  value: string;
  onChange: (value: string) => void;
  /** Called when a suggestion is picked; fill in the code and name from it. */
  onSelect: (head: AccountHead) => void;
  placeholder?: string;
  className?: string;
}

/**
 * Text box for a category name that suggests income or expense account heads
 * (across all active funds) as you type. Picking one fills the code and name.
 */
export function AccountHeadPicker({ type, level = "head", value, onChange, onSelect, placeholder, className }: AccountHeadPickerProps) {
  const [open, setOpen] = useState(false);
  const [heads, setHeads] = useState<AccountHead[] | null>(null);
  const [error, setError] = useState(false);
  const [active, setActive] = useState(0);
  // Show every head on focus; filter once the user starts typing.
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open || heads) return;
    let cancelled = false;
    setError(false);
    loadHeads(type)
      .then((rows) => !cancelled && setHeads(pickable(rows, level)))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [open, heads, type, level]);

  const suggestions = useMemo(() => {
    if (!heads) return [];
    const q = query.trim().toLowerCase();
    const matches = q
      ? heads.filter((h) =>
          [h.code, h.nameEn, h.nameBn].some((field) => field?.toLowerCase().includes(q)),
        )
      : heads;
    return matches.slice(0, MAX_SUGGESTIONS);
  }, [heads, query]);

  const pick = (head: AccountHead) => {
    onSelect(head);
    setQuery("");
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      return;
    }
    if (!open || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(suggestions[active]);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <Input
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => {
            setQuery("");
            setActive(0);
            setOpen(true);
          }}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-label={level === "group" ? "Group name" : "Category name"}
          aria-autocomplete="list"
          aria-expanded={open}
          role="combobox"
          maxLength={300}
          autoComplete="off"
          className={className}
        />
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="max-h-72 w-[min(32rem,90vw)] gap-0 overflow-y-auto border-base bg-overlay p-1"
        // Keep typing in the input while the list is open.
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          // Clicking back into the input shouldn't close and reopen the list.
          if ((e.target as HTMLElement | null)?.closest('[role="combobox"]')) e.preventDefault();
        }}
      >
        {error ? (
          <div className="p-2 text-sm text-destructive">
            Couldn&apos;t load the list.{" "}
            <button type="button" className="underline" onClick={() => setHeads(null)}>
              Retry
            </button>
          </div>
        ) : !heads ? (
          <div className="p-2 text-sm text-color-muted">Loading…</div>
        ) : suggestions.length === 0 ? (
          <div className="p-2 text-sm text-color-muted">
            {heads.length === 0
              ? `No ${type} ${level === "group" ? "groups" : "account heads"} yet. Add them in Chart of Accounts.`
              : "No match. The name you typed will be kept."}
          </div>
        ) : (
          <ul role="listbox">
            {suggestions.map((h, i) => (
              <li
                key={h.id}
                role="option"
                aria-selected={i === active}
                // mousedown, not click, so the input doesn't blur first.
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(h);
                }}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm",
                  i === active && "bg-muted",
                )}
              >
                <span className="w-12 shrink-0 font-mono text-xs text-color-muted">{h.code ?? "—"}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{headDisplayName(h)}</span>
                  {h.nameBn && <span className="block truncate text-xs text-color-muted">{h.nameEn}</span>}
                </span>
                <span className="shrink-0 text-xs text-color-muted">{h.fund.nameEn}</span>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
