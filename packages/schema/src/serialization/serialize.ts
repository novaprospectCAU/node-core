import type { NodeSchema } from '../types/node.js';
import type { NodeInstance } from '../types/node.js';
import type { GraphSchema } from '../types/graph.js';

export interface SerializedNodeSchema {
  type: string;
  version: number;
  title: string;
  category: string;
  description?: string;
  color?: string;
  inputs: unknown[];
  outputs: unknown[];
  parameters: unknown[];
  defaultSize: { width: number; height: number };
  subflow?: unknown;
  execution?: { pure?: boolean; streaming?: boolean };
}

export function serializeNodeSchema(schema: NodeSchema): SerializedNodeSchema {
  return JSON.parse(JSON.stringify(schema)) as SerializedNodeSchema;
}

export function serializeNodeInstance(instance: NodeInstance): unknown {
  return JSON.parse(JSON.stringify(instance));
}

export function serializeGraph(graph: GraphSchema): unknown {
  return JSON.parse(JSON.stringify(graph));
}
