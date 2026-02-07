import { describe, it, expect } from 'vitest';
import { computeNodeLayout } from './layout/node-layout.js';
import { computeEdgeLayout } from './layout/edge-layout.js';
import { pointInRect, hitTestNode, hitTestPort } from './layout/hit-testing.js';
import { defaultTheme } from './theme/default-theme.js';
import { NodeSchemaBuilder, dt } from '@node-core/schema';
import type { NodeInstance } from '@node-core/schema';

describe('computeNodeLayout', () => {
  it('computes layout for a Math node', () => {
    const schema = NodeSchemaBuilder
      .create('Math', 'Math')
      .category('Process')
      .size(160, 100)
      .input('a', 'A', dt('number'), { required: true })
      .input('b', 'B', dt('number'), { required: true })
      .output('out', 'result', dt('number'))
      .select('operation', 'Operation', [
        { label: 'Add', value: 'add' },
      ], 'add')
      .build();

    const instance: NodeInstance = {
      id: 'n1',
      type: 'Math',
      position: { x: 100, y: 200 },
      size: { width: 160, height: 100 },
      parameters: { operation: 'add' },
    };

    const descriptor = computeNodeLayout(schema, instance, defaultTheme);

    expect(descriptor.nodeId).toBe('n1');
    expect(descriptor.bounds).toEqual({ x: 100, y: 200, width: 160, height: 100 });
    expect(descriptor.visual.title).toBe('Math');
    expect(descriptor.ports).toHaveLength(3); // 2 inputs + 1 output
    expect(descriptor.parameterWidgets).toHaveLength(1); // operation select

    // Input ports should be on the left (x = 0)
    const inputPorts = descriptor.ports.filter(p => p.direction === 'input');
    expect(inputPorts).toHaveLength(2);
    expect(inputPorts[0].position.x).toBe(0);

    // Output ports should be on the right (x = width)
    const outputPorts = descriptor.ports.filter(p => p.direction === 'output');
    expect(outputPorts).toHaveLength(1);
    expect(outputPorts[0].position.x).toBe(160);
  });

  it('uses node color for header', () => {
    const schema = NodeSchemaBuilder
      .create('LLM', 'LLM')
      .category('AI')
      .color('#10a37f')
      .build();

    const instance: NodeInstance = {
      id: 'n1',
      type: 'LLM',
      position: { x: 0, y: 0 },
      size: { width: 280, height: 200 },
      parameters: {},
    };

    const descriptor = computeNodeLayout(schema, instance, defaultTheme);
    expect(descriptor.visual.headerColor).toBe('#10a37f');
  });

  it('skips hidden parameters in widget list', () => {
    const schema = NodeSchemaBuilder
      .create('Test', 'Test')
      .category('Test')
      .textInput('visible', 'Visible')
      .hidden('internal', 'data')
      .build();

    const instance: NodeInstance = {
      id: 'n1',
      type: 'Test',
      position: { x: 0, y: 0 },
      size: { width: 160, height: 100 },
      parameters: {},
    };

    const descriptor = computeNodeLayout(schema, instance, defaultTheme);
    expect(descriptor.parameterWidgets).toHaveLength(1);
    expect(descriptor.parameterWidgets[0].parameterId).toBe('visible');
  });
});

describe('computeEdgeLayout', () => {
  it('creates edge with bezier control points', () => {
    const edge = computeEdgeLayout(
      'e1',
      { x: 100, y: 50 },
      { x: 300, y: 100 },
    );

    expect(edge.edgeId).toBe('e1');
    expect(edge.sourcePosition).toEqual({ x: 100, y: 50 });
    expect(edge.targetPosition).toEqual({ x: 300, y: 100 });
    expect(edge.controlPoints.cp1.x).toBeGreaterThan(100);
    expect(edge.controlPoints.cp2.x).toBeLessThan(300);
  });
});

describe('hit testing', () => {
  it('pointInRect', () => {
    const rect = { x: 10, y: 10, width: 100, height: 50 };
    expect(pointInRect({ x: 50, y: 30 }, rect)).toBe(true);
    expect(pointInRect({ x: 0, y: 0 }, rect)).toBe(false);
    expect(pointInRect({ x: 10, y: 10 }, rect)).toBe(true); // edge
    expect(pointInRect({ x: 110, y: 60 }, rect)).toBe(true); // corner
  });

  it('hitTestNode', () => {
    const schema = NodeSchemaBuilder.create('Test', 'Test').category('Test').build();
    const instance: NodeInstance = {
      id: 'n1',
      type: 'Test',
      position: { x: 100, y: 200 },
      size: { width: 160, height: 100 },
      parameters: {},
    };

    const descriptor = computeNodeLayout(schema, instance, defaultTheme);

    expect(hitTestNode({ x: 150, y: 250 }, descriptor)).toBe(true);
    expect(hitTestNode({ x: 0, y: 0 }, descriptor)).toBe(false);
  });

  it('hitTestPort', () => {
    const schema = NodeSchemaBuilder
      .create('Test', 'Test')
      .category('Test')
      .input('in', 'input', dt('number'))
      .build();

    const instance: NodeInstance = {
      id: 'n1',
      type: 'Test',
      position: { x: 100, y: 200 },
      size: { width: 160, height: 100 },
      parameters: {},
    };

    const descriptor = computeNodeLayout(schema, instance, defaultTheme);
    const inputPort = descriptor.ports[0];

    // Click exactly on port
    const portWorldX = descriptor.bounds.x + inputPort.position.x;
    const portWorldY = descriptor.bounds.y + inputPort.position.y;

    const hit = hitTestPort({ x: portWorldX, y: portWorldY }, descriptor);
    expect(hit).not.toBeNull();
    expect(hit!.portId).toBe('in');

    // Click far away
    const miss = hitTestPort({ x: 0, y: 0 }, descriptor);
    expect(miss).toBeNull();
  });
});
