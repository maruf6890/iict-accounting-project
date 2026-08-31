import { buildTree, descendantIds } from "./build-tree";
import { AccountNode } from "./types";

export interface ParentOption {
  label: string;
  value: string;
}

/**
 * Flattened, indented list of every node as a potential parent, excluding
 * the node being edited and all of its descendants — parenting a node under
 * its own descendant would create a cycle.
 */
export function parentOptions(nodes: AccountNode[], excludeId?: string): ParentOption[] {
  const excluded = new Set<string>(
    excludeId ? [excludeId, ...descendantIds(nodes, excludeId)] : []
  );
  const tree = buildTree(nodes);
  const options: ParentOption[] = [];

  function walk(list: ReturnType<typeof buildTree>, depth: number) {
    list.forEach((n) => {
      if (!excluded.has(n.id)) {
        options.push({ label: `${"— ".repeat(depth)}${n.nameEn}`, value: n.id });
      }
      walk(n.children, depth + 1);
    });
  }

  walk(tree, 0);
  return options;
}
