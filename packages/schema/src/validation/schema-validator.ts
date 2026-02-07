import type { NodeSchema } from '../types/node.js';
import type { PortSchema } from '../types/port.js';
import type { ParameterSchema } from '../types/parameter.js';
import type { GraphSchema, EdgeSchema } from '../types/graph.js';
import { isTypeCompatible } from '../types/data-type.js';

export interface ValidationError {
  path: string;
  message: string;
}

export function validateNodeSchema(schema: NodeSchema): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!schema.type || schema.type.trim() === '') {
    errors.push({ path: 'type', message: 'Node type is required' });
  }

  if (!schema.title || schema.title.trim() === '') {
    errors.push({ path: 'title', message: 'Node title is required' });
  }

  if (!schema.category || schema.category.trim() === '') {
    errors.push({ path: 'category', message: 'Node category is required' });
  }

  if (schema.version < 1) {
    errors.push({ path: 'version', message: 'Version must be >= 1' });
  }

  if (schema.defaultSize.width <= 0 || schema.defaultSize.height <= 0) {
    errors.push({ path: 'defaultSize', message: 'Size must be positive' });
  }

  // Validate port IDs are unique
  const portIds = new Set<string>();
  for (const port of [...schema.inputs, ...schema.outputs]) {
    if (portIds.has(port.id)) {
      errors.push({ path: `ports.${port.id}`, message: `Duplicate port id: ${port.id}` });
    }
    portIds.add(port.id);
    errors.push(...validatePort(port));
  }

  // Validate parameter IDs are unique
  const paramIds = new Set<string>();
  for (const param of schema.parameters) {
    if (paramIds.has(param.id)) {
      errors.push({ path: `parameters.${param.id}`, message: `Duplicate parameter id: ${param.id}` });
    }
    paramIds.add(param.id);
    errors.push(...validateParameter(param));
  }

  return errors;
}

function validatePort(port: PortSchema): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!port.id || port.id.trim() === '') {
    errors.push({ path: `port.id`, message: 'Port id is required' });
  }

  if (!port.label || port.label.trim() === '') {
    errors.push({ path: `port.${port.id}.label`, message: 'Port label is required' });
  }

  if (!port.type || !port.type.base) {
    errors.push({ path: `port.${port.id}.type`, message: 'Port type is required' });
  }

  return errors;
}

function validateParameter(param: ParameterSchema): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!param.id || param.id.trim() === '') {
    errors.push({ path: `parameter.id`, message: 'Parameter id is required' });
  }

  if (!param.type || !param.type.base) {
    errors.push({ path: `parameter.${param.id}.type`, message: 'Parameter type is required' });
  }

  // Validate visibleWhen references
  if (param.visibleWhen && (!param.visibleWhen.parameterId || param.visibleWhen.parameterId.trim() === '')) {
    errors.push({
      path: `parameter.${param.id}.visibleWhen`,
      message: 'visibleWhen.parameterId is required',
    });
  }

  return errors;
}

export function validateGraphSchema(graph: GraphSchema): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!graph.id || graph.id.trim() === '') {
    errors.push({ path: 'graph.id', message: 'Graph id is required' });
  }

  if (!graph.name || graph.name.trim() === '') {
    errors.push({ path: 'graph.name', message: 'Graph name is required' });
  }

  // Validate node IDs are unique
  const nodeIds = new Set<string>();
  for (const node of graph.nodes) {
    if (nodeIds.has(node.id)) {
      errors.push({ path: `graph.nodes.${node.id}`, message: `Duplicate node id: ${node.id}` });
    }
    nodeIds.add(node.id);
  }

  // Validate edges reference existing nodes
  for (const edge of graph.edges) {
    errors.push(...validateEdge(edge, nodeIds));
  }

  return errors;
}

function validateEdge(edge: EdgeSchema, nodeIds: Set<string>): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!nodeIds.has(edge.sourceNodeId)) {
    errors.push({
      path: `edge.${edge.id}.sourceNodeId`,
      message: `Source node '${edge.sourceNodeId}' not found`,
    });
  }

  if (!nodeIds.has(edge.targetNodeId)) {
    errors.push({
      path: `edge.${edge.id}.targetNodeId`,
      message: `Target node '${edge.targetNodeId}' not found`,
    });
  }

  return errors;
}

/**
 * Check if two ports can be connected based on type compatibility
 */
export function canConnect(source: PortSchema, target: PortSchema): boolean {
  if (source.direction !== 'output' || target.direction !== 'input') {
    return false;
  }
  return isTypeCompatible(source.type, target.type);
}
