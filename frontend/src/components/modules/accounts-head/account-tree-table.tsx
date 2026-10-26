import { AccountTreeRow } from "./account-tree-row";
import { AccountTreeNode } from "./types";

interface AccountTreeTableProps {
  tree: AccountTreeNode[];
  loading?: boolean;
  emptyMessage?: string;
  onEdit: (node: AccountTreeNode) => void;
  onAddChild: (parent: AccountTreeNode) => void;
  onDelete: (node: AccountTreeNode) => void;
}

export function AccountTreeTable({ tree, loading, emptyMessage, onEdit, onAddChild, onDelete }: AccountTreeTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-base bg-surface">
      <div className="min-w-[760px]">
        <div className="flex items-center gap-2 bg-section px-3 py-2 text-[11px] uppercase tracking-wide text-color-muted">
          <span className="w-[14px] shrink-0" />
          <span className="w-24 shrink-0 text-center">Code</span>
          <span className="flex-1">Name</span>
          <span className="w-24 shrink-0">Kind</span>
          <span className="w-20 shrink-0">Type</span>
          <span className="w-16 shrink-0">Status</span>
          <span className="w-[92px] shrink-0 text-right">Actions</span>
        </div>

        {!loading &&
          tree.map((node) => (
            <AccountTreeRow
              key={node.id}
              node={node}
              depth={0}
              onEdit={onEdit}
              onAddChild={onAddChild}
              onDelete={onDelete}
            />
          ))}

        {(loading || tree.length === 0) && (
          <div className="border-t border-base px-3 py-6 text-center text-sm text-color-muted">
            {loading ? "Loading…" : emptyMessage ?? "No groups yet."}
          </div>
        )}
      </div>
    </div>
  );
}
