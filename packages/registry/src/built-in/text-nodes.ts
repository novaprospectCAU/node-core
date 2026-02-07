import { NodeSchemaBuilder, dt } from '@node-core/schema';
import type { NodeSchema } from '@node-core/schema';
import type { NodeExecutor } from '../executor-registry.js';

export const textNodeSchemas: NodeSchema[] = [
  NodeSchemaBuilder
    .create('TextJoin', 'Join Text')
    .category('Text')
    .description('Join multiple texts with separator')
    .size(180, 140)
    .input('text1', 'text 1', dt('string'), { required: true })
    .input('text2', 'text 2', dt('string'))
    .input('text3', 'text 3', dt('string'))
    .input('separator', 'separator', dt('string'))
    .output('out', 'result', dt('string'))
    .textInput('separator', 'Separator', '')
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('TextSplit', 'Split Text')
    .category('Text')
    .description('Split text by delimiter')
    .size(180, 100)
    .input('text', 'text', dt('string'), { required: true })
    .input('delimiter', 'delimiter', dt('string'))
    .output('out', 'array', dt('array'))
    .textInput('delimiter', 'Delimiter', ',')
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('TextReplace', 'Replace')
    .category('Text')
    .description('Find and replace in text')
    .size(180, 120)
    .input('text', 'text', dt('string'), { required: true })
    .input('find', 'find', dt('string'), { required: true })
    .input('replace', 'replace', dt('string'))
    .output('out', 'result', dt('string'))
    .toggle('useRegex', 'Use Regex', false)
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('TextLength', 'Text Length')
    .category('Text')
    .description('Get character count of text')
    .size(160, 80)
    .input('text', 'text', dt('string'), { required: true })
    .output('out', 'length', dt('number'))
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('TextCase', 'Change Case')
    .category('Text')
    .description('Convert to upper/lower/title case')
    .size(180, 100)
    .input('text', 'text', dt('string'), { required: true })
    .output('out', 'result', dt('string'))
    .select('case', 'Case', [
      { label: 'UPPER', value: 'upper' },
      { label: 'lower', value: 'lower' },
      { label: 'Title Case', value: 'title' },
      { label: 'Sentence case', value: 'sentence' },
    ], 'upper')
    .execution({ pure: true })
    .build(),
];

export const textNodeExecutors: Array<{ type: string; executor: NodeExecutor }> = [
  {
    type: 'TextJoin',
    executor: async (ctx) => {
      const texts = [ctx.inputs.text1, ctx.inputs.text2, ctx.inputs.text3]
        .filter(t => t !== undefined && t !== null)
        .map(String);
      const separator = String(ctx.parameters.separator ?? ctx.inputs.separator ?? '');
      return { outputs: { out: texts.join(separator) } };
    },
  },
  {
    type: 'TextSplit',
    executor: async (ctx) => {
      const text = String(ctx.inputs.text ?? '');
      const delimiter = String(ctx.parameters.delimiter ?? ctx.inputs.delimiter ?? ',');
      return { outputs: { out: text.split(delimiter) } };
    },
  },
  {
    type: 'TextReplace',
    executor: async (ctx) => {
      const text = String(ctx.inputs.text ?? '');
      const find = String(ctx.inputs.find ?? '');
      const replace = String(ctx.inputs.replace ?? '');
      const useRegex = Boolean(ctx.parameters.useRegex);

      let result: string;
      if (useRegex) {
        try {
          const regex = new RegExp(find, 'g');
          result = text.replace(regex, replace);
        } catch {
          result = text.split(find).join(replace);
        }
      } else {
        result = text.split(find).join(replace);
      }

      return { outputs: { out: result } };
    },
  },
  {
    type: 'TextLength',
    executor: async (ctx) => {
      const text = String(ctx.inputs.text ?? '');
      return { outputs: { out: text.length } };
    },
  },
  {
    type: 'TextCase',
    executor: async (ctx) => {
      const text = String(ctx.inputs.text ?? '');
      const caseType = String(ctx.parameters.case ?? 'upper');

      let result: string;
      switch (caseType) {
        case 'upper': result = text.toUpperCase(); break;
        case 'lower': result = text.toLowerCase(); break;
        case 'title': result = text.replace(/\b\w/g, c => c.toUpperCase()); break;
        case 'sentence': result = text.charAt(0).toUpperCase() + text.slice(1).toLowerCase(); break;
        default: result = text;
      }

      return { outputs: { out: result } };
    },
  },
];
