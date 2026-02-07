import { NodeSchemaBuilder, dt } from '@node-core/schema';
import type { NodeSchema } from '@node-core/schema';
import type { NodeExecutor } from '../executor-registry.js';

export const logicNodeSchemas: NodeSchema[] = [
  NodeSchemaBuilder
    .create('Condition', 'Condition')
    .category('Logic')
    .description('Branch based on condition')
    .size(180, 140)
    .input('condition', 'condition', dt('boolean'), { required: true })
    .input('true', 'if true', dt('any'))
    .input('false', 'if false', dt('any'))
    .output('out', 'output', dt('any'))
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('Compare', 'Compare')
    .category('Logic')
    .description('Compare two values (==, !=, <, >, <=, >=)')
    .size(160, 100)
    .input('a', 'A', dt('any'), { required: true })
    .input('b', 'B', dt('any'), { required: true })
    .output('result', 'result', dt('boolean'))
    .select('operator', 'Operator', [
      { label: '==', value: '==' },
      { label: '===', value: '===' },
      { label: '!=', value: '!=' },
      { label: '!==', value: '!==' },
      { label: '<', value: '<' },
      { label: '>', value: '>' },
      { label: '<=', value: '<=' },
      { label: '>=', value: '>=' },
    ], '==')
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('Gate', 'Gate')
    .category('Logic')
    .description('Pass through value when enabled')
    .size(160, 100)
    .input('input', 'input', dt('any'), { required: true })
    .input('enable', 'enable', dt('boolean'), { required: true })
    .output('out', 'output', dt('any'))
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('Switch', 'Switch')
    .category('Logic')
    .description('Route input to one of multiple outputs')
    .size(160, 140)
    .input('input', 'input', dt('any'), { required: true })
    .input('index', 'index', dt('number'), { required: true })
    .output('out0', 'out 0', dt('any'))
    .output('out1', 'out 1', dt('any'))
    .output('out2', 'out 2', dt('any'))
    .execution({ pure: true })
    .build(),
];

export const logicNodeExecutors: Array<{ type: string; executor: NodeExecutor }> = [
  {
    type: 'Condition',
    executor: async (ctx) => {
      const condition = Boolean(ctx.inputs.condition);
      const trueValue = ctx.inputs.true;
      const falseValue = ctx.inputs.false;
      return { outputs: { out: condition ? trueValue : falseValue } };
    },
  },
  {
    type: 'Compare',
    executor: async (ctx) => {
      const a = ctx.inputs.a;
      const b = ctx.inputs.b;
      const operator = String(ctx.parameters.operator ?? '==');

      let result: boolean;
      switch (operator) {
        case '==': result = a == b; break;
        case '===': result = a === b; break;
        case '!=': result = a != b; break;
        case '!==': result = a !== b; break;
        case '<': result = Number(a) < Number(b); break;
        case '>': result = Number(a) > Number(b); break;
        case '<=': result = Number(a) <= Number(b); break;
        case '>=': result = Number(a) >= Number(b); break;
        default: result = a == b;
      }

      return { outputs: { result } };
    },
  },
  {
    type: 'Gate',
    executor: async (ctx) => {
      const input = ctx.inputs.input;
      const enable = Boolean(ctx.inputs.enable);
      return { outputs: { out: enable ? input : undefined } };
    },
  },
  {
    type: 'Switch',
    executor: async (ctx) => {
      const input = ctx.inputs.input;
      const index = Math.floor(Number(ctx.inputs.index ?? 0));

      const outputs: Record<string, unknown> = {
        out0: undefined,
        out1: undefined,
        out2: undefined,
      };

      if (index >= 0 && index <= 2) {
        outputs[`out${index}`] = input;
      }

      return { outputs };
    },
  },
];
