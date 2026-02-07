import type { NodeInstance, EdgeSchema, NodeSchema } from '@node-core/schema';
import type { NodeTypeRegistry } from '@node-core/registry';
import type { ExecutorRegistry } from '@node-core/registry';
import type {
  EngineState,
  NodeState,
  ExecutionOptions,
  ExecutionEvent,
  ExecutionContext,
} from './executor.js';
import { topologicalSort } from './topological-sort.js';
import { collectInputs, resolveParameters } from './data-flow.js';

export class GraphEngine {
  private state: EngineState;
  private abortController: AbortController | null = null;
  private nodeRegistry: NodeTypeRegistry;
  private executorRegistry: ExecutorRegistry;

  constructor(nodeRegistry: NodeTypeRegistry, executorRegistry: ExecutorRegistry) {
    this.nodeRegistry = nodeRegistry;
    this.executorRegistry = executorRegistry;
    this.state = {
      status: 'idle',
      nodeStates: new Map(),
    };
  }

  getState(): EngineState {
    return this.state;
  }

  getNodeOutputs(nodeId: string): Record<string, unknown> | undefined {
    return this.state.nodeStates.get(nodeId)?.outputs;
  }

  abort(): void {
    this.abortController?.abort();
  }

  async execute(
    nodes: NodeInstance[],
    edges: EdgeSchema[],
    options: ExecutionOptions = {},
  ): Promise<EngineState> {
    const { onEvent, signal } = options;

    this.abortController = new AbortController();
    if (signal) {
      signal.addEventListener('abort', () => this.abortController?.abort());
    }

    const emit = (event: ExecutionEvent) => {
      onEvent?.(event);
    };

    this.state = {
      status: 'running',
      nodeStates: new Map(),
      startTime: Date.now(),
    };

    emit({ type: 'start' });

    try {
      const executionOrder = topologicalSort(nodes, edges);
      const nodeMap = new Map(nodes.map(n => [n.id, n]));

      for (const nodeId of executionOrder) {
        if (this.abortController.signal.aborted) {
          throw new Error('Execution aborted');
        }

        const node = nodeMap.get(nodeId);
        if (!node) continue;

        await this.executeNode(node, edges, emit);
      }

      this.state.status = 'success';
      this.state.endTime = Date.now();
      emit({ type: 'complete' });
    } catch (error) {
      this.state.status = 'error';
      this.state.endTime = Date.now();
      const message = error instanceof Error ? error.message : String(error);
      emit({ type: 'error', error: message });
    }

    return this.state;
  }

  private async executeNode(
    node: NodeInstance,
    edges: EdgeSchema[],
    emit: (event: ExecutionEvent) => void,
  ): Promise<void> {
    const nodeState: NodeState = {
      status: 'running',
      outputs: {},
      startTime: Date.now(),
    };
    this.state.nodeStates.set(node.id, nodeState);

    emit({ type: 'node-start', nodeId: node.id });

    try {
      const schema = this.nodeRegistry.get(node.type);
      if (!schema) {
        throw new Error(`No schema found for node type: ${node.type}`);
      }

      const executor = this.executorRegistry.get(node.type);
      if (!executor) {
        throw new Error(`No executor found for node type: ${node.type}`);
      }

      const inputs = collectInputs(node.id, edges, this.state.nodeStates);
      const parameters = resolveParameters(node.parameters, schema.parameters);

      const ctx: ExecutionContext = {
        nodeId: node.id,
        schema,
        inputs,
        parameters,
        signal: this.abortController?.signal,
      };

      const result = await executor(ctx);

      if (result.error) {
        throw new Error(result.error);
      }

      nodeState.status = 'success';
      nodeState.outputs = result.outputs;
      nodeState.endTime = Date.now();

      emit({ type: 'node-complete', nodeId: node.id, outputs: result.outputs });
    } catch (error) {
      nodeState.status = 'error';
      nodeState.error = error instanceof Error ? error.message : String(error);
      nodeState.endTime = Date.now();

      emit({ type: 'node-error', nodeId: node.id, error: nodeState.error });
      throw error;
    }
  }
}
