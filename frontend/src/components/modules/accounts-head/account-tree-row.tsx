"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Folder, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ACCOUNT_TYPE_LABEL } from "./account-types";
import { AccountTreeNode } from "./types";

interface AccountTreeRowProps {
  node: AccountTreeNode;
  depth: number;
  onEdit: (node: AccountTreeNode) => void;
  onAddChild: (parent: AccountTreeNode) => void;
  onDelete: (node: AccountTreeNode) => void;
}

export function AccountTreeRow({ node, depth, onEdit, onAddChild, onDelete }: AccountTreeRowProps) {
  const [open, setOpen] = useState(true);
  const hasChildren = node.children.length > 0;

  return (
    <>
      <div
        className={`flex items-center gap-2 border-t border-base px-3 py-2 hover:bg-section ${
          node.isGroup ? "bg-section/40" : ""
        } ${node.isActive ? "" : "opacity-60"}`}
        style={{ paddingLeft: 12 + depth * 20 }}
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

        <span className="w-24 shrink-0 truncate text-center font-mono text-xs text-color-muted">
          {node.code ?? "—"}
        </span>

        <span className={`flex flex-1 items-center gap-1.5 truncate text-sm ${node.isGroup ? "font-medium" : ""}`}>
          {node.isGroup && <Folder size={14} className="shrink-0 text-color-muted" />}
          <span className="truncate">{node.nameEn}</span>
          {node.nameBn && <span className="ml-1 truncate text-xs font-normal text-color-muted">{node.nameBn}</span>}
        </span>

        <span className="w-24 shrink-0">
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              node.isGroup ? "bg-violet-100 text-violet-800" : "bg-teal-100 text-teal-800"
            }`}
          >
            {node.isGroup ? (node.parentId ? "Sub-group" : "Group") : "Head"}
          </span>
        </span>

        <span className="w-20 shrink-0 text-xs text-color-muted">{ACCOUNT_TYPE_LABEL[node.accountType]}</span>

        <span className={`w-16 shrink-0 text-xs ${node.isActive ? "text-green-700" : "text-color-muted"}`}>
          {node.isActive ? "Active" : "Inactive"}
        </span>

        <div className="flex w-[92px] shrink-0 justify-end gap-1">
          {node.isGroup && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Add head or sub-group"
              onClick={() => onAddChild(node)}
            >
              <Plus size={14} />
            </Button>
          )}
          <Button type="button" variant="ghost" size="icon" title="Edit" onClick={() => onEdit(node)}>
            <Pencil size={14} />
          </Button>
          <Button type="button" variant="ghost" size="icon" title="Delete" onClick={() => onDelete(node)}>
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
