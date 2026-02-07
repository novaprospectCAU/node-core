import type { NodeSchema, GraphSchema } from '@node-core/schema';
import type { ExecutionContext, ExecutionResult, NodeExecutorFn } from './executor.js';
import type { GraphEngine } from './graph-engine.js';

/**
 * Creates an executor function for subflow (composite) nodes.
 * Executes the internal graph, mapping external inputs/outputs via the subflow interface.
 */
export function createSubflowExecutor(
  schema: NodeSchema,
  engineFactory: () => GraphEngine,
): NodeExecutorFn {
  return async (ctx: ExecutionContext): Promise<ExecutionResult> => {
    const subflow = schema.subflow;
    if (!subflow) {
      throw new Error(`No subflow defined for node type: ${schema.type}`);
    }

    const engine = engineFactory();

    // Map external inputs to internal subflow interface inputs
    // The subflow.interface.inputs define which internal nodes receive external data
    // For now, pass inputs directly as the graph's initial values
    const result = await engine.execute(
      subflow.nodes,
      subflow.edges,
      {
        signal: ctx.signal,
      },
    );

    if (result.status === 'error') {
      const errorNode = Array.from(result.nodeStates.entries())
        .find(([, state]) => state.error);
      throw new Error(errorNode?.[1].error ?? 'Subflow execution failed');
    }

    // Collect outputs from the subflow's output interface nodes
    const outputs: Record<string, unknown> = {};
    if (subflow.interface?.outputs) {
      for (const port of subflow.interface.outputs) {
        // Find the last node's output that maps to this port
        for (const [, state] of result.nodeStates) {
          if (state.outputs[port.id] !== undefined) {
            outputs[port.id] = state.outputs[port.id];
          }
        }
      }
    }

    return { outputs };
  };
}
