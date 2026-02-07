import type { NodeSchema } from '../types/node.js';
import type { PortSchema } from '../types/port.js';
import type { ParameterSchema, ParameterCondition } from '../types/parameter.js';
import { WidgetType } from '../types/parameter.js';
import type { TypeDescriptor } from '../types/data-type.js';
import type { GraphSchema } from '../types/graph.js';
import type { Size } from '../types/layout.js';

export class NodeSchemaBuilder {
  private schema: NodeSchema;

  private constructor(type: string, title: string) {
    this.schema = {
      type,
      version: 1,
      title,
      category: 'Uncategorized',
      inputs: [],
      outputs: [],
      parameters: [],
      defaultSize: { width: 160, height: 100 },
    };
  }

  static create(type: string, title: string): NodeSchemaBuilder {
    return new NodeSchemaBuilder(type, title);
  }

  version(v: number): this {
    this.schema.version = v;
    return this;
  }

  category(cat: string): this {
    this.schema.category = cat;
    return this;
  }

  description(desc: string): this {
    this.schema.description = desc;
    return this;
  }

  color(c: string): this {
    this.schema.color = c;
    return this;
  }

  size(width: number, height: number): this {
    this.schema.defaultSize = { width, height };
    return this;
  }

  sizePreset(preset: Size): this {
    this.schema.defaultSize = { ...preset };
    return this;
  }

  input(
    id: string,
    label: string,
    type: TypeDescriptor,
    options?: { required?: boolean; multi?: boolean; defaultValue?: unknown; description?: string },
  ): this {
    this.schema.inputs.push({
      id,
      label,
      direction: 'input',
      type,
      ...options,
    });
    return this;
  }

  output(
    id: string,
    label: string,
    type: TypeDescriptor,
    options?: { multi?: boolean; description?: string },
  ): this {
    this.schema.outputs.push({
      id,
      label,
      direction: 'output',
      type,
      ...options,
    });
    return this;
  }

  parameter(param: ParameterSchema): this {
    this.schema.parameters.push(param);
    return this;
  }

  // Convenience methods for common parameter widgets

  select(
    id: string,
    label: string,
    options: Array<{ label: string; value: string }>,
    defaultValue?: string,
    extra?: {
      group?: string;
      order?: number;
      description?: string;
      visibleWhen?: ParameterCondition;
    },
  ): this {
    this.schema.parameters.push({
      id,
      label,
      type: { base: 'string', constraints: { enum: options.map(o => o.value) } },
      widget: WidgetType.Select,
      defaultValue,
      widgetConfig: { options },
      ...extra,
    });
    return this;
  }

  numberInput(
    id: string,
    label: string,
    defaultValue?: number,
    extra?: {
      min?: number;
      max?: number;
      step?: number;
      group?: string;
      order?: number;
      description?: string;
      visibleWhen?: ParameterCondition;
    },
  ): this {
    const { min, max, step, ...rest } = extra ?? {};
    this.schema.parameters.push({
      id,
      label,
      type: { base: 'number', constraints: { min, max, step } },
      widget: WidgetType.NumberInput,
      defaultValue,
      ...rest,
    });
    return this;
  }

  slider(
    id: string,
    label: string,
    min: number,
    max: number,
    defaultValue?: number,
    extra?: {
      step?: number;
      group?: string;
      order?: number;
      description?: string;
      visibleWhen?: ParameterCondition;
    },
  ): this {
    const { step, ...rest } = extra ?? {};
    this.schema.parameters.push({
      id,
      label,
      type: { base: 'number', constraints: { min, max, step } },
      widget: WidgetType.Slider,
      defaultValue,
      ...rest,
    });
    return this;
  }

  textInput(
    id: string,
    label: string,
    defaultValue?: string,
    extra?: {
      group?: string;
      order?: number;
      description?: string;
      visibleWhen?: ParameterCondition;
    },
  ): this {
    this.schema.parameters.push({
      id,
      label,
      type: { base: 'string' },
      widget: WidgetType.TextInput,
      defaultValue,
      ...extra,
    });
    return this;
  }

  textArea(
    id: string,
    label: string,
    defaultValue?: string,
    extra?: {
      group?: string;
      order?: number;
      description?: string;
      visibleWhen?: ParameterCondition;
    },
  ): this {
    this.schema.parameters.push({
      id,
      label,
      type: { base: 'string' },
      widget: WidgetType.TextArea,
      defaultValue,
      ...extra,
    });
    return this;
  }

  toggle(
    id: string,
    label: string,
    defaultValue?: boolean,
    extra?: {
      group?: string;
      order?: number;
      description?: string;
      visibleWhen?: ParameterCondition;
    },
  ): this {
    this.schema.parameters.push({
      id,
      label,
      type: { base: 'boolean' },
      widget: WidgetType.Toggle,
      defaultValue,
      ...extra,
    });
    return this;
  }

  hidden(id: string, defaultValue?: unknown): this {
    this.schema.parameters.push({
      id,
      label: '',
      type: { base: 'any' },
      widget: WidgetType.Hidden,
      defaultValue,
    });
    return this;
  }

  execution(opts: { pure?: boolean; streaming?: boolean }): this {
    this.schema.execution = opts;
    return this;
  }

  subflow(graph: GraphSchema): this {
    this.schema.subflow = graph;
    return this;
  }

  build(): NodeSchema {
    return { ...this.schema };
  }
}
