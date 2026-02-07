import type { NodeSchema, NodeInstance } from '../types/node.js';
import type { PortSchema } from '../types/port.js';
import type { ParameterSchema } from '../types/parameter.js';
import type { GraphSchema, EdgeSchema } from '../types/graph.js';
import type { TypeDescriptor } from '../types/data-type.js';

export function deserializeNodeSchema(data: unknown): NodeSchema {
  const obj = data as Record<string, unknown>;
  return {
    type: String(obj.type),
    version: Number(obj.version ?? 1),
    title: String(obj.title),
    category: String(obj.category),
    description: obj.description as string | undefined,
    color: obj.color as string | undefined,
    inputs: deserializePorts(obj.inputs, 'input'),
    outputs: deserializePorts(obj.outputs, 'output'),
    parameters: deserializeParameters(obj.parameters),
    defaultSize: obj.defaultSize as { width: number; height: number },
    subflow: obj.subflow ? deserializeGraph(obj.subflow) : undefined,
    execution: obj.execution as { pure?: boolean; streaming?: boolean } | undefined,
  };
}

function deserializePorts(data: unknown, direction: 'input' | 'output'): PortSchema[] {
  if (!Array.isArray(data)) return [];
  return data.map((p: Record<string, unknown>) => ({
    id: String(p.id),
    label: String(p.label),
    direction,
    type: p.type as TypeDescriptor,
    defaultValue: p.defaultValue,
    required: p.required as boolean | undefined,
    multi: p.multi as boolean | undefined,
    description: p.description as string | undefined,
  }));
}

function deserializeParameters(data: unknown): ParameterSchema[] {
  if (!Array.isArray(data)) return [];
  return data.map((p: Record<string, unknown>) => ({
    id: String(p.id),
    label: String(p.label),
    type: p.type as TypeDescriptor,
    widget: p.widget as ParameterSchema['widget'],
    defaultValue: p.defaultValue,
    widgetConfig: p.widgetConfig as Record<string, unknown> | undefined,
    required: p.required as boolean | undefined,
    group: p.group as string | undefined,
    order: p.order as number | undefined,
    description: p.description as string | undefined,
    visibleWhen: p.visibleWhen as ParameterSchema['visibleWhen'],
  }));
}

export function deserializeNodeInstance(data: unknown): NodeInstance {
  const obj = data as Record<string, unknown>;
  return {
    id: String(obj.id),
    type: String(obj.type),
    position: obj.position as { x: number; y: number },
    size: obj.size as { width: number; height: number },
    parameters: (obj.parameters ?? {}) as Record<string, unknown>,
    collapsed: obj.collapsed as boolean | undefined,
    metadata: obj.metadata as Record<string, unknown> | undefined,
  };
}

export function deserializeGraph(data: unknown): GraphSchema {
  const obj = data as Record<string, unknown>;
  return {
    id: String(obj.id),
    name: String(obj.name),
    nodes: Array.isArray(obj.nodes) ? obj.nodes.map(deserializeNodeInstance) : [],
    edges: Array.isArray(obj.edges) ? obj.edges.map(deserializeEdge) : [],
    metadata: obj.metadata as Record<string, unknown> | undefined,
    interface: obj.interface as GraphSchema['interface'],
  };
}

function deserializeEdge(data: unknown): EdgeSchema {
  const obj = data as Record<string, unknown>;
  return {
    id: String(obj.id),
    sourceNodeId: String(obj.sourceNodeId),
    sourcePortId: String(obj.sourcePortId),
    targetNodeId: String(obj.targetNodeId),
    targetPortId: String(obj.targetPortId),
  };
}
