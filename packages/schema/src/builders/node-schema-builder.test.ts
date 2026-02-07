import { describe, it, expect } from 'vitest';
import { NodeSchemaBuilder } from './node-schema-builder.js';
import { dt } from '../types/data-type.js';
import { WidgetType } from '../types/parameter.js';

describe('NodeSchemaBuilder', () => {
  it('builds a basic node schema', () => {
    const schema = NodeSchemaBuilder
      .create('TestNode', 'Test Node')
      .category('Test')
      .description('A test node')
      .size(200, 150)
      .build();

    expect(schema.type).toBe('TestNode');
    expect(schema.title).toBe('Test Node');
    expect(schema.category).toBe('Test');
    expect(schema.description).toBe('A test node');
    expect(schema.version).toBe(1);
    expect(schema.defaultSize).toEqual({ width: 200, height: 150 });
    expect(schema.inputs).toEqual([]);
    expect(schema.outputs).toEqual([]);
    expect(schema.parameters).toEqual([]);
  });

  it('builds a Math node with ports and parameters', () => {
    const schema = NodeSchemaBuilder
      .create('Math', 'Math')
      .category('Process')
      .description('Perform math operations')
      .size(160, 100)
      .input('a', 'A', dt('number'), { required: true })
      .input('b', 'B', dt('number'), { required: true })
      .output('out', 'result', dt('number'))
      .select('operation', 'Operation', [
        { label: 'Add', value: 'add' },
        { label: 'Subtract', value: 'subtract' },
        { label: 'Multiply', value: 'multiply' },
        { label: 'Divide', value: 'divide' },
      ], 'add')
      .execution({ pure: true })
      .build();

    expect(schema.inputs).toHaveLength(2);
    expect(schema.inputs[0].id).toBe('a');
    expect(schema.inputs[0].required).toBe(true);
    expect(schema.inputs[0].direction).toBe('input');
    expect(schema.inputs[0].type).toEqual({ base: 'number' });

    expect(schema.outputs).toHaveLength(1);
    expect(schema.outputs[0].id).toBe('out');
    expect(schema.outputs[0].direction).toBe('output');

    expect(schema.parameters).toHaveLength(1);
    expect(schema.parameters[0].id).toBe('operation');
    expect(schema.parameters[0].widget).toBe(WidgetType.Select);
    expect(schema.parameters[0].defaultValue).toBe('add');
    expect(schema.parameters[0].widgetConfig?.options).toHaveLength(4);

    expect(schema.execution?.pure).toBe(true);
  });

  it('builds a node with various parameter types', () => {
    const schema = NodeSchemaBuilder
      .create('Complex', 'Complex Node')
      .category('Test')
      .numberInput('count', 'Count', 10, { min: 0, max: 100, step: 1 })
      .slider('opacity', 'Opacity', 0, 1, 0.5, { step: 0.01 })
      .textInput('name', 'Name', 'default')
      .textArea('description', 'Description', '')
      .toggle('enabled', 'Enabled', true)
      .hidden('internalState', null)
      .build();

    expect(schema.parameters).toHaveLength(6);

    expect(schema.parameters[0].widget).toBe(WidgetType.NumberInput);
    expect(schema.parameters[0].defaultValue).toBe(10);

    expect(schema.parameters[1].widget).toBe(WidgetType.Slider);
    expect(schema.parameters[1].type.constraints?.min).toBe(0);
    expect(schema.parameters[1].type.constraints?.max).toBe(1);

    expect(schema.parameters[2].widget).toBe(WidgetType.TextInput);
    expect(schema.parameters[3].widget).toBe(WidgetType.TextArea);
    expect(schema.parameters[4].widget).toBe(WidgetType.Toggle);
    expect(schema.parameters[5].widget).toBe(WidgetType.Hidden);
  });

  it('sets version and color', () => {
    const schema = NodeSchemaBuilder
      .create('Colored', 'Colored Node')
      .category('Test')
      .version(2)
      .color('#ff0000')
      .build();

    expect(schema.version).toBe(2);
    expect(schema.color).toBe('#ff0000');
  });
});
