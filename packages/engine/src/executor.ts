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

export type NodeExecutorFn = (ctx: ExecutionContext) => Promise<ExecutionResult>;

export type ExecutionStatus = 'idle' | 'running' | 'success' | 'error';

export interface NodeState {
  status: ExecutionStatus;
  outputs: Record<string, unknown>;
  error?: string;
  startTime?: number;
  endTime?: number;
}

export interface EngineState {
  status: ExecutionStatus;
  nodeStates: Map<string, NodeState>;
  startTime?: number;
  endTime?: number;
}

export type ExecutionEvent =
  | { type: 'start' }
  | { type: 'node-start'; nodeId: string }
  | { type: 'node-complete'; nodeId: string; outputs: Record<string, unknown> }
  | { type: 'node-error'; nodeId: string; error: string }
  | { type: 'complete' }
  | { type: 'error'; error: string };

export type ExecutionEventHandler = (event: ExecutionEvent) => void;

export interface ExecutionOptions {
  onEvent?: ExecutionEventHandler;
  signal?: AbortSignal;
}
