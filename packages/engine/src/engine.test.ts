import { describe, it, expect } from 'vitest';
import { GraphEngine } from './graph-engine.js';
import { topologicalSort } from './topological-sort.js';
import { resolveParameters } from './data-flow.js';
import { createBuiltinRegistries } from '@node-core/registry';
import type { NodeInstance, EdgeSchema } from '@node-core/schema';

describe('topologicalSort', () => {
  it('sorts a linear chain', () => {
    const nodes: NodeInstance[] = [
      { id: 'n1', type: 'A', position: { x: 0, y: 0 }, size: { width: 100, height: 50 }, parameters: {} },
      { id: 'n2', type: 'B', position: { x: 200, y: 0 }, size: { width: 100, height: 50 }, parameters: {} },
      { id: 'n3', type: 'C', position: { x: 400, y: 0 }, size: { width: 100, height: 50 }, parameters: {} },
    ];
    const edges: EdgeSchema[] = [
      { id: 'e1', sourceNodeId: 'n1', sourcePortId: 'out', targetNodeId: 'n2', targetPortId: 'in' },
      { id: 'e2', sourceNodeId: 'n2', sourcePortId: 'out', targetNodeId: 'n3', targetPortId: 'in' },
    ];

    const order = topologicalSort(nodes, edges);
    expect(order.indexOf('n1')).toBeLessThan(order.indexOf('n2'));
    expect(order.indexOf('n2')).toBeLessThan(order.indexOf('n3'));
  });

  it('throws on cycle', () => {
    const nodes: NodeInstance[] = [
      { id: 'n1', type: 'A', position: { x: 0, y: 0 }, size: { width: 100, height: 50 }, parameters: {} },
      { id: 'n2', type: 'B', position: { x: 200, y: 0 }, size: { width: 100, height: 50 }, parameters: {} },
    ];
    const edges: EdgeSchema[] = [
      { id: 'e1', sourceNodeId: 'n1', sourcePortId: 'out', targetNodeId: 'n2', targetPortId: 'in' },
      { id: 'e2', sourceNodeId: 'n2', sourcePortId: 'out', targetNodeId: 'n1', targetPortId: 'in' },
    ];

    expect(() => topologicalSort(nodes, edges)).toThrow('Cycle detected');
  });

  it('handles disconnected nodes', () => {
    const nodes: NodeInstance[] = [
      { id: 'n1', type: 'A', position: { x: 0, y: 0 }, size: { width: 100, height: 50 }, parameters: {} },
      { id: 'n2', type: 'B', position: { x: 200, y: 0 }, size: { width: 100, height: 50 }, parameters: {} },
    ];
    const edges: EdgeSchema[] = [];

    const order = topologicalSort(nodes, edges);
    expect(order).toHaveLength(2);
    expect(order).toContain('n1');
    expect(order).toContain('n2');
  });
});

describe('resolveParameters', () => {
  it('uses instance values over defaults', () => {
    const result = resolveParameters(
      { operation: 'multiply' },
      [{ id: 'operation', defaultValue: 'add' }],
    );
    expect(result.operation).toBe('multiply');
  });

  it('falls back to defaults', () => {
    const result = resolveParameters(
      {},
      [{ id: 'operation', defaultValue: 'add' }],
    );
    expect(result.operation).toBe('add');
  });

  it('includes extra instance params', () => {
    const result = resolveParameters(
      { extra: 'value' },
      [{ id: 'operation', defaultValue: 'add' }],
    );
    expect(result.extra).toBe('value');
  });
});

describe('GraphEngine', () => {
  it('executes a simple number → math → display flow', async () => {
    const { nodeRegistry, executorRegistry } = createBuiltinRegistries();
    const engine = new GraphEngine(nodeRegistry, executorRegistry);

    const nodes: NodeInstance[] = [
      { id: 'num1', type: 'NumberInput', position: { x: 0, y: 0 }, size: { width: 160, height: 80 }, parameters: { value: 10 } },
      { id: 'num2', type: 'NumberInput', position: { x: 0, y: 100 }, size: { width: 160, height: 80 }, parameters: { value: 5 } },
      { id: 'math', type: 'Math', position: { x: 200, y: 50 }, size: { width: 160, height: 100 }, parameters: { operation: 'add' } },
    ];

    const edges: EdgeSchema[] = [
      { id: 'e1', sourceNodeId: 'num1', sourcePortId: 'out', targetNodeId: 'math', targetPortId: 'a' },
      { id: 'e2', sourceNodeId: 'num2', sourcePortId: 'out', targetNodeId: 'math', targetPortId: 'b' },
    ];

    const result = await engine.execute(nodes, edges);

    expect(result.status).toBe('success');
    expect(engine.getNodeOutputs('math')).toEqual({ out: 15 });
  });

  it('executes math with subtract', async () => {
    const { nodeRegistry, executorRegistry } = createBuiltinRegistries();
    const engine = new GraphEngine(nodeRegistry, executorRegistry);

    const nodes: NodeInstance[] = [
      { id: 'num1', type: 'NumberInput', position: { x: 0, y: 0 }, size: { width: 160, height: 80 }, parameters: { value: 20 } },
      { id: 'num2', type: 'NumberInput', position: { x: 0, y: 100 }, size: { width: 160, height: 80 }, parameters: { value: 7 } },
      { id: 'math', type: 'Math', position: { x: 200, y: 50 }, size: { width: 160, height: 100 }, parameters: { operation: 'subtract' } },
    ];

    const edges: EdgeSchema[] = [
      { id: 'e1', sourceNodeId: 'num1', sourcePortId: 'out', targetNodeId: 'math', targetPortId: 'a' },
      { id: 'e2', sourceNodeId: 'num2', sourcePortId: 'out', targetNodeId: 'math', targetPortId: 'b' },
    ];

    const result = await engine.execute(nodes, edges);

    expect(result.status).toBe('success');
    expect(engine.getNodeOutputs('math')).toEqual({ out: 13 });
  });

  it('fires execution events', async () => {
    const { nodeRegistry, executorRegistry } = createBuiltinRegistries();
    const engine = new GraphEngine(nodeRegistry, executorRegistry);

    const events: string[] = [];

    const nodes: NodeInstance[] = [
      { id: 'n1', type: 'NumberInput', position: { x: 0, y: 0 }, size: { width: 160, height: 80 }, parameters: { value: 42 } },
    ];

    await engine.execute(nodes, [], {
      onEvent: (e) => events.push(e.type),
    });

    expect(events).toEqual(['start', 'node-start', 'node-complete', 'complete']);
  });

  it('handles text operations', async () => {
    const { nodeRegistry, executorRegistry } = createBuiltinRegistries();
    const engine = new GraphEngine(nodeRegistry, executorRegistry);

    const nodes: NodeInstance[] = [
      { id: 't1', type: 'TextInput', position: { x: 0, y: 0 }, size: { width: 160, height: 80 }, parameters: { text: 'hello' } },
      { id: 'tc', type: 'TextCase', position: { x: 200, y: 0 }, size: { width: 180, height: 100 }, parameters: { case: 'upper' } },
    ];

    const edges: EdgeSchema[] = [
      { id: 'e1', sourceNodeId: 't1', sourcePortId: 'out', targetNodeId: 'tc', targetPortId: 'text' },
    ];

    const result = await engine.execute(nodes, edges);

    expect(result.status).toBe('success');
    expect(engine.getNodeOutputs('tc')).toEqual({ out: 'HELLO' });
  });

  it('reports error for unknown node type', async () => {
    const { nodeRegistry, executorRegistry } = createBuiltinRegistries();
    const engine = new GraphEngine(nodeRegistry, executorRegistry);

    const nodes: NodeInstance[] = [
      { id: 'n1', type: 'UnknownNode', position: { x: 0, y: 0 }, size: { width: 160, height: 80 }, parameters: {} },
    ];

    const result = await engine.execute(nodes, []);
    expect(result.status).toBe('error');
  });
});
