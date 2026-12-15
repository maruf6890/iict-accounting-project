import { buildTree, descendantIds } from "./build-tree";
import { toBnDigits } from "@/lib/bn";
import { AccountHead, AccountTreeNode } from "./types";

export interface ParentOption {
  label: string;
  value: string;
}

/**
 * Indented list of the fund's groups as possible parents. Heads can't hold
 * children, and the node being edited plus its descendants are left out —
 * parenting a node under its own descendant would create a cycle.
 */
export function parentOptions(nodes: AccountHead[], excludeId?: string): ParentOption[] {
  const excluded = new Set<string>(
    excludeId ? [excludeId, ...descendantIds(nodes, excludeId)] : []
  );
  const options: ParentOption[] = [];

  function walk(list: AccountTreeNode[], depth: number) {
    list.forEach((n) => {
      if (!n.isGroup) return;
      if (!excluded.has(n.id)) {
        const code = n.code ? `${toBnDigits(n.code)} · ` : "";
        options.push({ label: `${"— ".repeat(depth)}${code}${n.nameEn}`, value: n.id });
      }
      walk(n.children, depth + 1);
    });
  }

  walk(buildTree(nodes), 0);
  return options;
}
