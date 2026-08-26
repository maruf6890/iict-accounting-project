import { AccountNode, AccountTreeNode } from "./types";

export function buildTree(nodes: AccountNode[]): AccountTreeNode[] {
  const byParent = new Map<string | null, AccountNode[]>();
  nodes.forEach((n) => {
    const list = byParent.get(n.parentId) ?? [];
    list.push(n);
    byParent.set(n.parentId, list);
  });

  function attach(parentId: string | null): AccountTreeNode[] {
    const children = (byParent.get(parentId) ?? [])
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder);
    return children.map((n) => ({ ...n, children: attach(n.id) }));
  }

  return attach(null);
}

/** All descendant ids of a node (not including the node itself) — used to block/cascade deletes. */
export function descendantIds(nodes: AccountNode[], id: string): string[] {
  const directChildren = nodes.filter((n) => n.parentId === id);
  return directChildren.flatMap((c) => [c.id, ...descendantIds(nodes, c.id)]);
}
