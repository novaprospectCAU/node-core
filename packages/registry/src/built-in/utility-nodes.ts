import { NodeSchemaBuilder, dt } from '@node-core/schema';
import type { NodeSchema } from '@node-core/schema';
import type { NodeExecutor } from '../executor-registry.js';

export const utilityNodeSchemas: NodeSchema[] = [
  NodeSchemaBuilder
    .create('Delay', 'Delay')
    .category('Utility')
    .description('Wait for specified milliseconds')
    .size(160, 100)
    .input('input', 'input', dt('any'), { required: true })
    .input('ms', 'ms', dt('number'))
    .output('out', 'output', dt('any'))
    .numberInput('ms', 'Delay (ms)', 1000, { min: 0, step: 100 })
    .build(),

  NodeSchemaBuilder
    .create('Debug', 'Debug')
    .category('Utility')
    .description('Log value to console')
    .size(160, 80)
    .input('input', 'input', dt('any'), { required: true })
    .output('out', 'pass', dt('any'))
    .textInput('label', 'Label', '')
    .build(),

  NodeSchemaBuilder
    .create('Comment', 'Note')
    .category('Utility')
    .description('Documentation note (no execution)')
    .size(200, 100)
    .textArea('text', 'Note', '')
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('Random', 'Random')
    .category('Utility')
    .description('Generate random number')
    .size(160, 100)
    .input('min', 'min', dt('number'))
    .input('max', 'max', dt('number'))
    .output('out', 'value', dt('number'))
    .numberInput('min', 'Min', 0)
    .numberInput('max', 'Max', 1)
    .toggle('integer', 'Integer only', false)
    .build(),

  NodeSchemaBuilder
    .create('Timestamp', 'Timestamp')
    .category('Utility')
    .description('Get current timestamp')
    .size(180, 100)
    .output('ms', 'milliseconds', dt('number'))
    .output('iso', 'ISO string', dt('string'))
    .build(),
];

export const utilityNodeExecutors: Array<{ type: string; executor: NodeExecutor }> = [
  {
    type: 'Delay',
    executor: async (ctx) => {
      const input = ctx.inputs.input;
      const ms = Math.max(0, Math.floor(Number(ctx.parameters.ms ?? ctx.inputs.ms ?? 1000)));
      await new Promise(resolve => setTimeout(resolve, ms));
      return { outputs: { out: input } };
    },
  },
  {
    type: 'Debug',
    executor: async (ctx) => {
      const input = ctx.inputs.input;
      return { outputs: { out: input } };
    },
  },
  {
    type: 'Comment',
    executor: async () => {
      return { outputs: {} };
    },
  },
  {
    type: 'Random',
    executor: async (ctx) => {
      const min = Number(ctx.parameters.min ?? ctx.inputs.min ?? 0);
      const max = Number(ctx.parameters.max ?? ctx.inputs.max ?? 1);
      const isInteger = Boolean(ctx.parameters.integer);
      let value = min + Math.random() * (max - min);
      if (isInteger) {
        value = Math.floor(value);
      }
      return { outputs: { out: value } };
    },
  },
  {
    type: 'Timestamp',
    executor: async () => {
      const now = Date.now();
      return {
        outputs: {
          ms: now,
          iso: new Date(now).toISOString(),
        },
      };
    },
  },
];
