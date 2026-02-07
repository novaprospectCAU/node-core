import type { NodeInstance, EdgeSchema } from '@node-core/schema';

/**
 * Topologically sort nodes to determine execution order.
 * @returns Sorted node IDs (execution order)
 * @throws If a cycle is detected
 */
export function topologicalSort(nodes: NodeInstance[], edges: EdgeSchema[]): string[] {
  const adjacency = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  for (const node of nodes) {
    adjacency.set(node.id, []);
    inDegree.set(node.id, 0);
  }

  for (const edge of edges) {
    const targets = adjacency.get(edge.sourceNodeId);
    if (targets) {
      targets.push(edge.targetNodeId);
    }
    inDegree.set(edge.targetNodeId, (inDegree.get(edge.targetNodeId) ?? 0) + 1);
  }

  const queue: string[] = [];
  for (const [nodeId, degree] of inDegree) {
    if (degree === 0) {
      queue.push(nodeId);
    }
  }

  const result: string[] = [];

  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    result.push(nodeId);

    const targets = adjacency.get(nodeId) ?? [];
    for (const targetId of targets) {
      const newDegree = (inDegree.get(targetId) ?? 1) - 1;
      inDegree.set(targetId, newDegree);
      if (newDegree === 0) {
        queue.push(targetId);
      }
    }
  }

  if (result.length !== nodes.length) {
    throw new Error('Cycle detected in graph - cannot execute');
  }

  return result;
}

export function getDependencies(nodeId: string, edges: EdgeSchema[]): string[] {
  return edges
    .filter(e => e.targetNodeId === nodeId)
    .map(e => e.sourceNodeId);
}

export function getDependents(nodeId: string, edges: EdgeSchema[]): string[] {
  return edges
    .filter(e => e.sourceNodeId === nodeId)
    .map(e => e.targetNodeId);
}
