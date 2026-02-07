import { NodeSchemaBuilder, dt } from '@node-core/schema';
import type { NodeSchema } from '@node-core/schema';
import type { NodeExecutor } from '../executor-registry.js';

export const inputNodeSchemas: NodeSchema[] = [
  NodeSchemaBuilder
    .create('NumberInput', 'Number')
    .category('Input')
    .description('Outputs a number value')
    .size(160, 80)
    .output('out', 'value', dt('number'))
    .numberInput('value', 'Value', 0)
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('TextInput', 'Text')
    .category('Input')
    .description('Outputs a text value')
    .size(160, 80)
    .output('out', 'text', dt('string'))
    .textInput('text', 'Text', '')
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('ImageInput', 'Load Image')
    .category('Input')
    .description('Load an image file')
    .size(180, 140)
    .output('out', 'image', dt('image'))
    .hidden('imageData')
    .hidden('fileName')
    .build(),
];

export const inputNodeExecutors: Array<{ type: string; executor: NodeExecutor }> = [
  {
    type: 'NumberInput',
    executor: async (ctx) => {
      const value = ctx.parameters.value ?? 0;
      return { outputs: { out: Number(value) } };
    },
  },
  {
    type: 'TextInput',
    executor: async (ctx) => {
      const text = ctx.parameters.text ?? '';
      return { outputs: { out: String(text) } };
    },
  },
  {
    type: 'ImageInput',
    executor: async (ctx) => {
      const imageData = ctx.parameters.imageData as string | undefined;
      const fileName = ctx.parameters.fileName as string | undefined;
      if (!imageData) {
        throw new Error('No image loaded');
      }
      return {
        outputs: { out: { type: 'image', imageData, fileName } },
      };
    },
  },
];
