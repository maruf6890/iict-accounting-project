"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountTypeBadge } from "./account-type-badge";
import { AccountTreeNode } from "./types";

interface AccountTreeRowProps {
  node: AccountTreeNode;
  depth: number;
  onEdit: (node: AccountTreeNode) => void;
  onAddChild: (parentId: string) => void;
  onDelete: (node: AccountTreeNode) => void;
}

export function AccountTreeRow({ node, depth, onEdit, onAddChild, onDelete }: AccountTreeRowProps) {
  const [open, setOpen] = useState(true);
  const hasChildren = node.children.length > 0;
  const isGroup = node.parentId === null || hasChildren;

  return (
    <>
      <div
        className={`flex items-center gap-2 border-t border-base px-3 py-2 hover:bg-section ${
          isGroup ? "bg-section/40" : ""
        }`}
        style={{ paddingLeft: 12 + depth * 20 }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="text-color-muted hover:text-color-base"
          >
            {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        ) : (
          <span className="w-[14px] shrink-0" />
        )}

        <span className="w-20 shrink-0 truncate font-mono text-xs text-color-muted">
          {node.code ?? "—"}
        </span>

        <span
          className={`flex-1 truncate text-sm ${
            isGroup ? "font-semibold text-color-base" : "text-color-base"
          }`}
        >
          {node.nameEn}
          {node.nameBn && <span className="ml-2 text-xs text-color-muted">{node.nameBn}</span>}
        </span>

        <AccountTypeBadge type={node.type} />

        <span className="hidden w-20 shrink-0 text-right text-xs text-color-muted sm:block">
          {node.pageRange ?? ""}
        </span>

        <div className="flex shrink-0 gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Add child account"
            onClick={() => onAddChild(node.id)}
          >
            <Plus size={14} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Edit"
            onClick={() => onEdit(node)}
          >
            <Pencil size={14} />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Delete"
            onClick={() => onDelete(node)}
          >
            <Trash2 size={14} className="text-destructive" />
          </Button>
        </div>
      </div>

      {open &&
        node.children.map((child) => (
          <AccountTreeRow
            key={child.id}
            node={child}
            depth={depth + 1}
            onEdit={onEdit}
            onAddChild={onAddChild}
            onDelete={onDelete}
          />
        ))}
    </>
  );
}
