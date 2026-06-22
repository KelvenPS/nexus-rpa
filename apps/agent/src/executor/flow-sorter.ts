/**
 * Sorts flow nodes in execution order by traversing edges from the start node.
 *
 * Rules:
 * - Starts at node where actionType === "start.manual" (or first node if absent)
 * - Follows edges source → target (picks first edge when multiple exits exist)
 * - Ignores loops (visited guard)
 * - Appends orphan nodes (not reachable via edges) at the end
 */
export function sortFlowNodes(nodes: any[], edges: any[]): any[] {
  if (nodes.length === 0) return [];

  // Build source → target map (first edge wins for multi-output)
  const nextMap = new Map<string, string>();
  for (const edge of edges) {
    if (!nextMap.has(edge.source)) {
      nextMap.set(edge.source, edge.target);
    }
  }

  // Find entry point
  const startNode =
    nodes.find((n) => n.data?.actionType === "start.manual") ??
    // Fallback: node with smallest X position (leftmost)
    [...nodes].sort((a, b) => (a.position?.x ?? 0) - (b.position?.x ?? 0))[0];

  const ordered: any[] = [];
  const visited = new Set<string>();
  let currentId: string | undefined = startNode?.id;

  while (currentId && !visited.has(currentId)) {
    const node = nodes.find((n) => n.id === currentId);
    if (!node) break;
    ordered.push(node);
    visited.add(currentId);
    currentId = nextMap.get(currentId);
  }

  // Append orphan nodes not reachable via the main path (ordered by X position)
  const orphans = nodes
    .filter((n) => !visited.has(n.id))
    .sort((a, b) => (a.position?.x ?? 0) - (b.position?.x ?? 0));

  return [...ordered, ...orphans];
}
