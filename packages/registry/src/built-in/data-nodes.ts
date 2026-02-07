import { NodeSchemaBuilder, dt } from '@node-core/schema';
import type { NodeSchema } from '@node-core/schema';
import type { NodeExecutor } from '../executor-registry.js';

export const dataNodeSchemas: NodeSchema[] = [
  NodeSchemaBuilder
    .create('JSONParse', 'Parse JSON')
    .category('Data')
    .description('Parse JSON string to object')
    .size(180, 80)
    .input('json', 'json', dt('string'), { required: true })
    .output('out', 'object', dt('object'))
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('JSONStringify', 'To JSON')
    .category('Data')
    .description('Convert object to JSON string')
    .size(180, 80)
    .input('object', 'object', dt('any'), { required: true })
    .output('out', 'json', dt('string'))
    .toggle('pretty', 'Pretty Print', false)
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('GetProperty', 'Get Property')
    .category('Data')
    .description('Get property from object by key')
    .size(180, 100)
    .input('object', 'object', dt('object'), { required: true })
    .input('key', 'key', dt('string'), { required: true })
    .output('out', 'value', dt('any'))
    .textInput('key', 'Key', '')
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('ArrayGet', 'Get Item')
    .category('Data')
    .description('Get item from array by index')
    .size(160, 100)
    .input('array', 'array', dt('array'), { required: true })
    .input('index', 'index', dt('number'), { required: true })
    .output('out', 'item', dt('any'))
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('ArrayLength', 'Array Length')
    .category('Data')
    .description('Get length of array')
    .size(160, 80)
    .input('array', 'array', dt('array'), { required: true })
    .output('out', 'length', dt('number'))
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('CreateArray', 'Create Array')
    .category('Data')
    .description('Create array from inputs')
    .size(160, 140)
    .input('item0', 'item 0', dt('any'))
    .input('item1', 'item 1', dt('any'))
    .input('item2', 'item 2', dt('any'))
    .input('item3', 'item 3', dt('any'))
    .output('out', 'array', dt('array'))
    .execution({ pure: true })
    .build(),
];

export const dataNodeExecutors: Array<{ type: string; executor: NodeExecutor }> = [
  {
    type: 'JSONParse',
    executor: async (ctx) => {
      const json = String(ctx.inputs.json ?? '{}');
      try {
        const parsed = JSON.parse(json);
        return { outputs: { out: parsed } };
      } catch (e) {
        throw new Error(`Invalid JSON: ${e instanceof Error ? e.message : String(e)}`);
      }
    },
  },
  {
    type: 'JSONStringify',
    executor: async (ctx) => {
      const object = ctx.inputs.object;
      const pretty = Boolean(ctx.parameters.pretty);
      const json = pretty ? JSON.stringify(object, null, 2) : JSON.stringify(object);
      return { outputs: { out: json } };
    },
  },
  {
    type: 'GetProperty',
    executor: async (ctx) => {
      const object = ctx.inputs.object as Record<string, unknown> | undefined;
      const key = String(ctx.inputs.key ?? ctx.parameters.key ?? '');
      if (!object || typeof object !== 'object') {
        return { outputs: { out: undefined } };
      }
      const keys = key.split('.');
      let value: unknown = object;
      for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
          value = (value as Record<string, unknown>)[k];
        } else {
          value = undefined;
          break;
        }
      }
      return { outputs: { out: value } };
    },
  },
  {
    type: 'ArrayGet',
    executor: async (ctx) => {
      const array = ctx.inputs.array;
      const index = Math.floor(Number(ctx.inputs.index ?? 0));
      if (!Array.isArray(array)) {
        return { outputs: { out: undefined } };
      }
      const actualIndex = index < 0 ? array.length + index : index;
      return { outputs: { out: array[actualIndex] } };
    },
  },
  {
    type: 'ArrayLength',
    executor: async (ctx) => {
      const array = ctx.inputs.array;
      if (!Array.isArray(array)) {
        return { outputs: { out: 0 } };
      }
      return { outputs: { out: array.length } };
    },
  },
  {
    type: 'CreateArray',
    executor: async (ctx) => {
      const items = [ctx.inputs.item0, ctx.inputs.item1, ctx.inputs.item2, ctx.inputs.item3]
        .filter(item => item !== undefined);
      return { outputs: { out: items } };
    },
  },
];
