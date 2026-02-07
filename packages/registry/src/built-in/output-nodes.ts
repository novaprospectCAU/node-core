import { NodeSchemaBuilder, dt } from '@node-core/schema';
import type { NodeSchema } from '@node-core/schema';
import type { NodeExecutor } from '../executor-registry.js';

export const outputNodeSchemas: NodeSchema[] = [
  NodeSchemaBuilder
    .create('Display', 'Display')
    .category('Output')
    .description('Display result')
    .size(180, 140)
    .input('in', 'input', dt('any'), { required: true })
    .hidden('displayValue')
    .build(),

  NodeSchemaBuilder
    .create('SaveImage', 'Save Image')
    .category('Output')
    .description('Save image to file')
    .size(180, 120)
    .input('image', 'image', dt('image'), { required: true })
    .input('path', 'path', dt('string'))
    .textInput('path', 'Filename', 'output.png')
    .build(),
];

export const outputNodeExecutors: Array<{ type: string; executor: NodeExecutor }> = [
  {
    type: 'Display',
    executor: async (ctx) => {
      const input = ctx.inputs.in;
      return { outputs: {} };
    },
  },
  {
    type: 'SaveImage',
    executor: async (ctx) => {
      const image = ctx.inputs.image as { type: string; imageData: string } | undefined;
      if (!image || !image.imageData) {
        throw new Error('No image input');
      }
      return { outputs: {} };
    },
  },
];
