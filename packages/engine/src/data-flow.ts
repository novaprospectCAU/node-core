import type { EdgeSchema } from '@node-core/schema';
import type { NodeState } from './executor.js';

/**
 * Collect input values for a node from upstream node outputs
 */
export function collectInputs(
  nodeId: string,
  edges: EdgeSchema[],
  nodeStates: Map<string, NodeState>,
): Record<string, unknown> {
  const inputs: Record<string, unknown> = {};

  const incomingEdges = edges.filter(e => e.targetNodeId === nodeId);

  for (const edge of incomingEdges) {
    const sourceState = nodeStates.get(edge.sourceNodeId);
    if (sourceState?.outputs) {
      const value = sourceState.outputs[edge.sourcePortId];
      inputs[edge.targetPortId] = value;
    }
  }

  return inputs;
}

/**
 * Resolve parameter values: use instance values, falling back to schema defaults
 */
export function resolveParameters(
  instanceParams: Record<string, unknown>,
  schemaDefaults: Array<{ id: string; defaultValue?: unknown }>,
): Record<string, unknown> {
  const resolved: Record<string, unknown> = {};

  for (const param of schemaDefaults) {
    resolved[param.id] = instanceParams[param.id] ?? param.defaultValue;
  }

  // Also include any instance params not in schema (forward compat)
  for (const [key, value] of Object.entries(instanceParams)) {
    if (!(key in resolved)) {
      resolved[key] = value;
    }
  }

  return resolved;
}
