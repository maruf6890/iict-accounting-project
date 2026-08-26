import { AccountTreeRow } from "./account-tree-row";
import { AccountTreeNode } from "./types";

interface AccountTreeTableProps {
  tree: AccountTreeNode[];
  onEdit: (node: AccountTreeNode) => void;
  onAddChild: (parentId: string) => void;
  onDelete: (node: AccountTreeNode) => void;
}

export function AccountTreeTable({ tree, onEdit, onAddChild, onDelete }: AccountTreeTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-base bg-surface">
      <div className="flex items-center gap-2 bg-section px-3 py-2 text-[11px] uppercase tracking-wide text-color-muted">
        <span className="w-[14px] shrink-0" />
        <span className="w-20 shrink-0">Code</span>
        <span className="flex-1">Name</span>
        <span className="w-16 shrink-0 text-center">Type</span>
        <span className="hidden w-20 shrink-0 text-right sm:block">Pages</span>
        <span className="w-[92px] shrink-0 text-right">Actions</span>
      </div>

      {tree.map((node) => (
        <AccountTreeRow
          key={node.id}
          node={node}
          depth={0}
          onEdit={onEdit}
          onAddChild={onAddChild}
          onDelete={onDelete}
        />
      ))}

      {tree.length === 0 && (
        <div className="border-t border-base px-3 py-6 text-center text-sm text-color-muted">
          No accounts yet.
        </div>
      )}
    </div>
  );
}
