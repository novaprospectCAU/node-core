import type { NodeInstance } from './node.js';
import type { PortSchema } from './port.js';

export interface EdgeSchema {
  id: string;
  sourceNodeId: string;
  sourcePortId: string;
  targetNodeId: string;
  targetPortId: string;
}

export interface GraphSchema {
  id: string;
  name: string;
  nodes: NodeInstance[];
  edges: EdgeSchema[];
  metadata?: Record<string, unknown>;
  /** External interface when used as a subflow */
  interface?: {
    inputs: PortSchema[];
    outputs: PortSchema[];
  };
}
