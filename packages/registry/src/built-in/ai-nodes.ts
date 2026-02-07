import { NodeSchemaBuilder, dt, WidgetType } from '@node-core/schema';
import type { NodeSchema } from '@node-core/schema';
import type { NodeExecutor } from '../executor-registry.js';

export const aiNodeSchemas: NodeSchema[] = [
  NodeSchemaBuilder
    .create('LLMChat', 'LLM Chat')
    .category('AI')
    .description('Chat with GPT, Claude, or other LLMs')
    .color('#10a37f')
    .size(280, 200)
    .input('prompt', 'prompt', dt('string'), { required: true })
    .input('systemPrompt', 'system', dt('string'))
    .output('response', 'response', dt('string'))
    .output('tokens', 'tokens', dt('number'))
    .select('provider', 'Provider', [
      { label: 'OpenAI', value: 'openai' },
      { label: 'Anthropic', value: 'anthropic' },
    ], 'openai', { group: 'Model' })
    .textInput('apiKeyId', 'API Key ID', '', { group: 'Model' })
    .textInput('model', 'Model', 'gpt-4o-mini', { group: 'Model' })
    .slider('temperature', 'Temperature', 0, 2, 0.7, { step: 0.1, group: 'Parameters' })
    .numberInput('maxTokens', 'Max Tokens', 2048, { min: 1, max: 128000, group: 'Parameters' })
    .toggle('stream', 'Stream', true, { group: 'Parameters' })
    .execution({ streaming: true })
    .build(),

  NodeSchemaBuilder
    .create('ImageGenerate', 'Image Generate')
    .category('AI')
    .description('Generate images with DALL-E')
    .color('#ff6b35')
    .size(240, 280)
    .input('prompt', 'prompt', dt('string'), { required: true })
    .input('negative', 'negative', dt('string'))
    .output('image', 'image', dt('image'))
    .select('provider', 'Provider', [
      { label: 'OpenAI', value: 'openai' },
    ], 'openai', { group: 'Model' })
    .textInput('apiKeyId', 'API Key ID', '', { group: 'Model' })
    .textInput('model', 'Model', 'dall-e-3', { group: 'Model' })
    .select('size', 'Size', [
      { label: '1024x1024', value: '1024x1024' },
      { label: '1024x1792', value: '1024x1792' },
      { label: '1792x1024', value: '1792x1024' },
    ], '1024x1024', { group: 'Parameters' })
    .select('quality', 'Quality', [
      { label: 'Standard', value: 'standard' },
      { label: 'HD', value: 'hd' },
    ], 'standard', { group: 'Parameters' })
    .build(),

  NodeSchemaBuilder
    .create('PromptTemplate', 'Prompt Template')
    .category('AI')
    .description('Template with {{variable}} substitution')
    .color('#8b5cf6')
    .size(240, 160)
    .input('var1', 'var1', dt('string'))
    .input('var2', 'var2', dt('string'))
    .input('var3', 'var3', dt('string'))
    .output('prompt', 'prompt', dt('string'))
    .textArea('template', 'Template', 'Hello {{var1}}, please {{var2}}.')
    .execution({ pure: true })
    .build(),
];

export const aiNodeExecutors: Array<{ type: string; executor: NodeExecutor }> = [
  {
    type: 'LLMChat',
    executor: async (ctx) => {
      // Placeholder - actual LLM call depends on provider integration
      const prompt = String(ctx.inputs.prompt ?? '');
      return {
        outputs: {
          response: `[LLM response to: ${prompt}]`,
          tokens: 0,
        },
      };
    },
  },
  {
    type: 'ImageGenerate',
    executor: async (ctx) => {
      // Placeholder - actual image generation depends on provider integration
      return {
        outputs: {
          image: { type: 'image', imageData: '', prompt: ctx.inputs.prompt },
        },
      };
    },
  },
  {
    type: 'PromptTemplate',
    executor: async (ctx) => {
      let template = String(ctx.parameters.template ?? '');
      const vars: Record<string, string> = {
        var1: String(ctx.inputs.var1 ?? ''),
        var2: String(ctx.inputs.var2 ?? ''),
        var3: String(ctx.inputs.var3 ?? ''),
      };
      for (const [key, value] of Object.entries(vars)) {
        template = template.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
      }
      return { outputs: { prompt: template } };
    },
  },
];
