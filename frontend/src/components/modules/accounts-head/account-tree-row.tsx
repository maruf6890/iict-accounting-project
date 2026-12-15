"use client";

import { toBnDigits } from "@/lib/bn";
import { useState } from "react";
import { ChevronDown, ChevronRight, Columns3, Folder, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ACCOUNT_TYPE_LABEL } from "./account-types";
import { HeadHeadingsPanel, hasHeadings, type Labels } from "./head-headings-panel";
import { AccountTreeNode } from "./types";

interface AccountTreeRowProps {
  node: AccountTreeNode;
  depth: number;
  readOnly?: boolean;
  onEdit: (node: AccountTreeNode) => void;
  onAddChild: (parent: AccountTreeNode) => void;
  onDelete: (node: AccountTreeNode) => void;
  /** Saves a head's standard column headings (null clears them). */
  onSaveHeadings: (node: AccountTreeNode, labels: Labels | null) => Promise<void>;
}

export function AccountTreeRow({ node, depth, readOnly, onEdit, onAddChild, onDelete, onSaveHeadings }: AccountTreeRowProps) {
  const [open, setOpen] = useState(true);
  const [headingsOpen, setHeadingsOpen] = useState(false);
  const hasChildren = node.children.length > 0;
  // Only income and expense heads appear on the budget's detailed pages.
  const canSetHeadings = !node.isGroup && (node.accountType === "income" || node.accountType === "expense");
  const customHeadings = hasHeadings(node.detailLabels);

  return (
    <>
      <div
        className={`flex items-center gap-2 border-t border-base px-3 py-2 hover:bg-section ${
          node.isGroup ? "bg-[color-mix(in_oklab,var(--section)_40%,var(--surface))]" : "bg-surface"
        } ${node.isActive ? "" : "opacity-60"}`}
        style={{ paddingLeft: 12 + depth * 12 }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="text-color-muted hover:text-color-base"
            aria-label={open ? "Collapse" : "Expand"}
          >
            {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        ) : (
          <span className="w-[14px] shrink-0" />
        )}

        <span className="w-16 shrink-0 truncate text-center font-mono text-xs text-color-muted md:w-24">
          {node.code ? toBnDigits(node.code) : "—"}
        </span>

        <span className={`flex min-w-0 flex-1 items-center gap-1.5 text-sm md:truncate ${node.isGroup ? "font-medium" : ""}`}>
          {node.isGroup && <Folder size={14} className="shrink-0 text-color-muted" />}
          <span className="break-words md:truncate">{node.nameEn}</span>
          {node.nameBn && <span className="ml-1 hidden truncate text-xs font-normal text-color-muted md:inline">{node.nameBn}</span>}
        </span>

        <span className="hidden w-24 shrink-0 md:block">
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              node.isGroup ? "bg-violet-100 text-violet-800" : "bg-teal-100 text-teal-800"
            }`}
          >
            {node.isGroup ? (node.parentId ? "Sub-group" : "Group") : "Head"}
          </span>
        </span>

        <span className="hidden w-20 shrink-0 text-xs text-color-muted md:block">{ACCOUNT_TYPE_LABEL[node.accountType]}</span>

        <span className={`hidden w-16 shrink-0 text-xs md:block ${node.isActive ? "text-green-700" : "text-color-muted"}`}>
          {node.isActive ? "Active" : "Inactive"}
        </span>

        {!readOnly && (
        <div className="sticky right-0 flex shrink-0 flex-col justify-end gap-1 bg-inherit sm:w-[128px] sm:flex-row">
          {node.isGroup && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Add head or sub-group"
              aria-label={`Add head or sub-group under ${node.nameEn}`}
              onClick={() => onAddChild(node)}
            >
              <Plus size={14} />
            </Button>
          )}
          {canSetHeadings && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title={customHeadings ? "Column headings (custom set)" : "Column headings"}
              aria-label={`Column headings for ${node.nameEn}`}
              aria-expanded={headingsOpen}
              onClick={() => setHeadingsOpen((v) => !v)}
              className="relative"
            >
              <Columns3 size={14} className={customHeadings ? "text-color-base" : "text-color-muted"} />
              {customHeadings && <span aria-hidden className="absolute right-1 top-1 size-1.5 rounded-full bg-primary" />}
            </Button>
          )}
          <Button type="button" variant="ghost" size="icon" title="Edit" aria-label={`Edit ${node.nameEn}`} onClick={() => onEdit(node)}>
            <Pencil size={14} />
          </Button>
          <Button type="button" variant="ghost" size="icon" title="Delete" aria-label={`Delete ${node.nameEn}`} onClick={() => onDelete(node)}>
            <Trash2 size={14} className="text-destructive" />
          </Button>
        </div>
        )}
      </div>

      {!readOnly && canSetHeadings && headingsOpen && (
        <HeadHeadingsPanel
          head={node}
          onCancel={() => setHeadingsOpen(false)}
          onSave={async (labels) => {
            await onSaveHeadings(node, labels);
            setHeadingsOpen(false);
          }}
        />
      )}

      {open &&
        node.children.map((child) => (
          <AccountTreeRow
            key={child.id}
            node={child}
            depth={depth + 1}
            readOnly={readOnly}
            onEdit={onEdit}
            onAddChild={onAddChild}
            onDelete={onDelete}
            onSaveHeadings={onSaveHeadings}
          />
        ))}
    </>
  );
}
