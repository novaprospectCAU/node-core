import { describe, it, expect } from 'vitest';
import { validateNodeSchema, validateGraphSchema, canConnect } from './schema-validator.js';
import { NodeSchemaBuilder } from '../builders/node-schema-builder.js';
import { dt } from '../types/data-type.js';
import type { PortSchema } from '../types/port.js';
import type { GraphSchema } from '../types/graph.js';

describe('validateNodeSchema', () => {
  it('validates a correct schema', () => {
    const schema = NodeSchemaBuilder
      .create('Test', 'Test Node')
      .category('Test')
      .input('in', 'input', dt('any'))
      .output('out', 'output', dt('any'))
      .build();

    const errors = validateNodeSchema(schema);
    expect(errors).toEqual([]);
  });

  it('reports missing type', () => {
    const schema = NodeSchemaBuilder
      .create('', 'Test Node')
      .category('Test')
      .build();

    const errors = validateNodeSchema(schema);
    expect(errors.some(e => e.path === 'type')).toBe(true);
  });

  it('reports missing title', () => {
    const schema = NodeSchemaBuilder
      .create('Test', '')
      .category('Test')
      .build();

    const errors = validateNodeSchema(schema);
    expect(errors.some(e => e.path === 'title')).toBe(true);
  });

  it('reports duplicate port IDs', () => {
    const schema = NodeSchemaBuilder
      .create('Test', 'Test')
      .category('Test')
      .input('dup', 'A', dt('number'))
      .output('dup', 'B', dt('number'))
      .build();

    const errors = validateNodeSchema(schema);
    expect(errors.some(e => e.message.includes('Duplicate port id'))).toBe(true);
  });

  it('reports duplicate parameter IDs', () => {
    const schema = NodeSchemaBuilder
      .create('Test', 'Test')
      .category('Test')
      .textInput('dup', 'First')
      .textInput('dup', 'Second')
      .build();

    const errors = validateNodeSchema(schema);
    expect(errors.some(e => e.message.includes('Duplicate parameter id'))).toBe(true);
  });
});

describe('validateGraphSchema', () => {
  it('validates a correct graph', () => {
    const graph: GraphSchema = {
      id: 'g1',
      name: 'Test Graph',
      nodes: [
        { id: 'n1', type: 'NumberInput', position: { x: 0, y: 0 }, size: { width: 160, height: 80 }, parameters: {} },
        { id: 'n2', type: 'Display', position: { x: 300, y: 0 }, size: { width: 180, height: 140 }, parameters: {} },
      ],
      edges: [
        { id: 'e1', sourceNodeId: 'n1', sourcePortId: 'out', targetNodeId: 'n2', targetPortId: 'in' },
      ],
    };

    const errors = validateGraphSchema(graph);
    expect(errors).toEqual([]);
  });

  it('reports missing edge target', () => {
    const graph: GraphSchema = {
      id: 'g1',
      name: 'Test',
      nodes: [
        { id: 'n1', type: 'NumberInput', position: { x: 0, y: 0 }, size: { width: 160, height: 80 }, parameters: {} },
      ],
      edges: [
        { id: 'e1', sourceNodeId: 'n1', sourcePortId: 'out', targetNodeId: 'n99', targetPortId: 'in' },
      ],
    };

    const errors = validateGraphSchema(graph);
    expect(errors.some(e => e.message.includes('n99'))).toBe(true);
  });
});

describe('canConnect', () => {
  it('allows output → input connection', () => {
    const source: PortSchema = { id: 'out', label: 'out', direction: 'output', type: dt('number') };
    const target: PortSchema = { id: 'in', label: 'in', direction: 'input', type: dt('number') };
    expect(canConnect(source, target)).toBe(true);
  });

  it('rejects input → input connection', () => {
    const source: PortSchema = { id: 'a', label: 'a', direction: 'input', type: dt('number') };
    const target: PortSchema = { id: 'b', label: 'b', direction: 'input', type: dt('number') };
    expect(canConnect(source, target)).toBe(false);
  });

  it('rejects incompatible types', () => {
    const source: PortSchema = { id: 'out', label: 'out', direction: 'output', type: dt('string') };
    const target: PortSchema = { id: 'in', label: 'in', direction: 'input', type: dt('number') };
    expect(canConnect(source, target)).toBe(false);
  });

  it('allows any type connections', () => {
    const source: PortSchema = { id: 'out', label: 'out', direction: 'output', type: dt('string') };
    const target: PortSchema = { id: 'in', label: 'in', direction: 'input', type: dt('any') };
    expect(canConnect(source, target)).toBe(true);
  });
});
