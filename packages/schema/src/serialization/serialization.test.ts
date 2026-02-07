import { describe, it, expect } from 'vitest';
import { serializeNodeSchema, serializeGraph } from './serialize.js';
import { deserializeNodeSchema, deserializeGraph } from './deserialize.js';
import { NodeSchemaBuilder, dt } from '../index.js';
import type { GraphSchema } from '../types/graph.js';

describe('serialization roundtrip', () => {
  it('NodeSchema survives serialize → deserialize', () => {
    const original = NodeSchemaBuilder
      .create('Math', 'Math')
      .category('Process')
      .description('Perform math operations')
      .size(160, 100)
      .color('#ff0000')
      .version(2)
      .input('a', 'A', dt('number'), { required: true })
      .input('b', 'B', dt('number'), { required: true })
      .output('out', 'result', dt('number'))
      .select('operation', 'Operation', [
        { label: 'Add', value: 'add' },
        { label: 'Subtract', value: 'subtract' },
      ], 'add')
      .execution({ pure: true })
      .build();

    const serialized = serializeNodeSchema(original);
    const deserialized = deserializeNodeSchema(serialized);

    expect(deserialized.type).toBe(original.type);
    expect(deserialized.version).toBe(original.version);
    expect(deserialized.title).toBe(original.title);
    expect(deserialized.category).toBe(original.category);
    expect(deserialized.description).toBe(original.description);
    expect(deserialized.color).toBe(original.color);
    expect(deserialized.defaultSize).toEqual(original.defaultSize);
    expect(deserialized.inputs).toHaveLength(original.inputs.length);
    expect(deserialized.outputs).toHaveLength(original.outputs.length);
    expect(deserialized.parameters).toHaveLength(original.parameters.length);
    expect(deserialized.execution).toEqual(original.execution);

    // Check port details
    expect(deserialized.inputs[0].id).toBe('a');
    expect(deserialized.inputs[0].type.base).toBe('number');
    expect(deserialized.inputs[0].required).toBe(true);
  });

  it('GraphSchema survives serialize → deserialize', () => {
    const original: GraphSchema = {
      id: 'g1',
      name: 'Test Graph',
      nodes: [
        { id: 'n1', type: 'NumberInput', position: { x: 0, y: 0 }, size: { width: 160, height: 80 }, parameters: { value: 42 } },
        { id: 'n2', type: 'Math', position: { x: 300, y: 0 }, size: { width: 160, height: 100 }, parameters: { operation: 'add' } },
      ],
      edges: [
        { id: 'e1', sourceNodeId: 'n1', sourcePortId: 'out', targetNodeId: 'n2', targetPortId: 'a' },
      ],
      metadata: { version: '1.0' },
    };

    const serialized = serializeGraph(original);
    const deserialized = deserializeGraph(serialized);

    expect(deserialized.id).toBe(original.id);
    expect(deserialized.name).toBe(original.name);
    expect(deserialized.nodes).toHaveLength(2);
    expect(deserialized.edges).toHaveLength(1);
    expect(deserialized.nodes[0].parameters.value).toBe(42);
    expect(deserialized.edges[0].sourceNodeId).toBe('n1');
    expect(deserialized.metadata?.version).toBe('1.0');
  });
});
