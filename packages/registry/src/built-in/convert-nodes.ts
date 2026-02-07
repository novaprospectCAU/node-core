import { NodeSchemaBuilder, dt } from '@node-core/schema';
import type { NodeSchema } from '@node-core/schema';
import type { NodeExecutor } from '../executor-registry.js';

export const convertNodeSchemas: NodeSchema[] = [
  NodeSchemaBuilder
    .create('ToString', 'To String')
    .category('Convert')
    .description('Convert value to string')
    .size(160, 80)
    .input('value', 'value', dt('any'), { required: true })
    .output('out', 'string', dt('string'))
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('ToNumber', 'To Number')
    .category('Convert')
    .description('Convert value to number')
    .size(160, 80)
    .input('value', 'value', dt('any'), { required: true })
    .output('out', 'number', dt('number'))
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('ToBoolean', 'To Boolean')
    .category('Convert')
    .description('Convert value to boolean')
    .size(160, 80)
    .input('value', 'value', dt('any'), { required: true })
    .output('out', 'boolean', dt('boolean'))
    .execution({ pure: true })
    .build(),
];

export const convertNodeExecutors: Array<{ type: string; executor: NodeExecutor }> = [
  {
    type: 'ToString',
    executor: async (ctx) => {
      const value = ctx.inputs.value;
      let result: string;
      if (value === null || value === undefined) {
        result = '';
      } else if (typeof value === 'object') {
        result = JSON.stringify(value);
      } else {
        result = String(value);
      }
      return { outputs: { out: result } };
    },
  },
  {
    type: 'ToNumber',
    executor: async (ctx) => {
      const value = ctx.inputs.value;
      let result: number;
      if (typeof value === 'number') {
        result = value;
      } else if (typeof value === 'string') {
        result = parseFloat(value) || 0;
      } else if (typeof value === 'boolean') {
        result = value ? 1 : 0;
      } else {
        result = 0;
      }
      return { outputs: { out: result } };
    },
  },
  {
    type: 'ToBoolean',
    executor: async (ctx) => {
      const value = ctx.inputs.value;
      const falsy = [false, 0, '', null, undefined, 'false', '0', 'no', 'off'];
      const result = !falsy.includes(value as typeof falsy[number]);
      return { outputs: { out: result } };
    },
  },
];
