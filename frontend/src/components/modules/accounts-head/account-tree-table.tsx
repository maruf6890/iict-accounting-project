import { AccountTreeRow } from "./account-tree-row";
import type { Labels } from "./head-headings-panel";
import { AccountTreeNode } from "./types";

interface AccountTreeTableProps {
  tree: AccountTreeNode[];
  loading?: boolean;
  /** Hides the add, edit and delete buttons. */
  readOnly?: boolean;
  emptyMessage?: string;
  onEdit: (node: AccountTreeNode) => void;
  onAddChild: (parent: AccountTreeNode) => void;
  onDelete: (node: AccountTreeNode) => void;
  onSaveHeadings: (node: AccountTreeNode, labels: Labels | null) => Promise<void>;
}

export function AccountTreeTable({ tree, loading, readOnly, emptyMessage, onEdit, onAddChild, onDelete, onSaveHeadings }: AccountTreeTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-base bg-surface">
      <div className="md:min-w-[760px]">
        <div className="flex items-center gap-2 bg-section px-3 py-2 text-[11px] uppercase tracking-wide text-color-muted">
          <span className="w-[14px] shrink-0" />
          <span className="w-16 shrink-0 text-center md:w-24">Code</span>
          <span className="flex-1">Name</span>
          <span className="hidden w-24 shrink-0 md:block">Kind</span>
          <span className="hidden w-20 shrink-0 md:block">Type</span>
          <span className="hidden w-16 shrink-0 md:block">Status</span>
          {!readOnly && <span className="sticky right-0 w-8 shrink-0 overflow-hidden bg-section text-right text-transparent sm:w-[128px] sm:text-inherit">Actions</span>}
        </div>

        {!loading &&
          tree.map((node) => (
            <AccountTreeRow
              key={node.id}
              node={node}
              depth={0}
              readOnly={readOnly}
              onEdit={onEdit}
              onAddChild={onAddChild}
              onDelete={onDelete}
              onSaveHeadings={onSaveHeadings}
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
