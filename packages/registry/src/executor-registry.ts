import type { NodeSchema } from '@node-core/schema';

export interface ExecutionContext {
  nodeId: string;
  schema: NodeSchema;
  inputs: Record<string, unknown>;
  parameters: Record<string, unknown>;
  signal?: AbortSignal;
}

export interface ExecutionResult {
  outputs: Record<string, unknown>;
  error?: string;
}

export type NodeExecutor = (ctx: ExecutionContext) => Promise<ExecutionResult>;

export class ExecutorRegistry {
  private executors: Map<string, NodeExecutor> = new Map();

  register(nodeType: string, executor: NodeExecutor): void {
    this.executors.set(nodeType, executor);
  }

  get(nodeType: string): NodeExecutor | undefined {
    return this.executors.get(nodeType);
  }

  has(nodeType: string): boolean {
    return this.executors.has(nodeType);
  }

  getRegisteredTypes(): string[] {
    return Array.from(this.executors.keys());
  }

  unregister(nodeType: string): boolean {
    return this.executors.delete(nodeType);
  }

  clear(): void {
    this.executors.clear();
  }
}
