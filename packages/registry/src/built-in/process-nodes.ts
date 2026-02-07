import { NodeSchemaBuilder, dt } from '@node-core/schema';
import type { NodeSchema } from '@node-core/schema';
import type { NodeExecutor } from '../executor-registry.js';

export const processNodeSchemas: NodeSchema[] = [
  NodeSchemaBuilder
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
      { label: 'Power', value: 'power' },
      { label: 'Modulo', value: 'modulo' },
    ], 'add')
    .execution({ pure: true })
    .build(),

  NodeSchemaBuilder
    .create('Resize', 'Resize')
    .category('Process')
    .description('Resize an image')
    .size(180, 120)
    .input('image', 'image', dt('image'), { required: true })
    .input('scale', 'scale', dt('number'))
    .output('out', 'image', dt('image'))
    .slider('scale', 'Scale', 0.1, 10, 1, { step: 0.1 })
    .build(),

  NodeSchemaBuilder
    .create('Filter', 'Filter')
    .category('Process')
    .description('Apply filter to image')
    .size(180, 100)
    .input('image', 'image', dt('image'), { required: true })
    .output('out', 'image', dt('image'))
    .select('filter', 'Filter', [
      { label: 'None', value: 'none' },
      { label: 'Grayscale', value: 'grayscale' },
      { label: 'Blur', value: 'blur' },
      { label: 'Sharpen', value: 'sharpen' },
      { label: 'Invert', value: 'invert' },
      { label: 'Sepia', value: 'sepia' },
      { label: 'Brightness', value: 'brightness' },
    ], 'none')
    .build(),

  NodeSchemaBuilder
    .create('Merge', 'Merge')
    .category('Process')
    .description('Merge multiple inputs')
    .size(160, 100)
    .input('a', 'A', dt('any'), { required: true })
    .input('b', 'B', dt('any'))
    .output('out', 'output', dt('any'))
    .select('mode', 'Mode', [
      { label: 'Array', value: 'array' },
      { label: 'Object', value: 'object' },
    ], 'array')
    .build(),
];

export const processNodeExecutors: Array<{ type: string; executor: NodeExecutor }> = [
  {
    type: 'Math',
    executor: async (ctx) => {
      const a = Number(ctx.inputs.a ?? 0);
      const b = Number(ctx.inputs.b ?? 0);
      const operation = String(ctx.parameters.operation ?? 'add');

      let result: number;
      switch (operation) {
        case 'add': result = a + b; break;
        case 'subtract': result = a - b; break;
        case 'multiply': result = a * b; break;
        case 'divide': result = b !== 0 ? a / b : 0; break;
        case 'power': result = Math.pow(a, b); break;
        case 'modulo': result = b !== 0 ? a % b : 0; break;
        default: result = a + b;
      }

      return { outputs: { out: result } };
    },
  },
  {
    type: 'Resize',
    executor: async (ctx) => {
      const image = ctx.inputs.image as { type: string; imageData: string; fileName?: string } | undefined;
      const scale = Number(ctx.parameters.scale ?? ctx.inputs.scale ?? 1);
      if (!image || !image.imageData) {
        throw new Error('No image input');
      }
      // Actual resize requires canvas (browser), return metadata for now
      return {
        outputs: {
          out: { type: 'image', imageData: image.imageData, fileName: image.fileName, scale },
        },
      };
    },
  },
  {
    type: 'Filter',
    executor: async (ctx) => {
      const image = ctx.inputs.image as { type: string; imageData: string; fileName?: string } | undefined;
      const filterType = String(ctx.parameters.filter ?? 'none');
      if (!image || !image.imageData) {
        throw new Error('No image input');
      }
      return {
        outputs: {
          out: { type: 'image', imageData: image.imageData, fileName: image.fileName, filter: filterType },
        },
      };
    },
  },
  {
    type: 'Merge',
    executor: async (ctx) => {
      const a = ctx.inputs.a;
      const b = ctx.inputs.b;
      const mode = String(ctx.parameters.mode ?? 'array');
      const output = mode === 'object' ? { a, b } : [a, b];
      return { outputs: { out: output } };
    },
  },
];
