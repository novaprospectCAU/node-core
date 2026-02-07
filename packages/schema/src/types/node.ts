import type { PortSchema } from './port.js';
import type { ParameterSchema } from './parameter.js';
import type { GraphSchema } from './graph.js';
import type { Size, Position } from './layout.js';

export interface NodeSchema {
  type: string;
  version: number;
  title: string;
  category: string;
  description?: string;
  color?: string;

  inputs: PortSchema[];
  outputs: PortSchema[];
  parameters: ParameterSchema[];

  defaultSize: Size;

  /** Subflow graph for custom/composite nodes */
  subflow?: GraphSchema;

  execution?: {
    pure?: boolean;
    streaming?: boolean;
  };
}

export interface NodeInstance {
  id: string;
  type: string;
  position: Position;
  size: Size;
  parameters: Record<string, unknown>;
  collapsed?: boolean;
  metadata?: Record<string, unknown>;
}
