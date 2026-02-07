import { describe, it, expect } from 'vitest';
import { createBuiltinRegistries, BUILTIN_SCHEMAS, BUILTIN_EXECUTORS, NodeTypeRegistry, ExecutorRegistry, PluginManager } from './index.js';
import { NodeSchemaBuilder, dt } from '@node-core/schema';

describe('createBuiltinRegistries', () => {
  it('registers all built-in schemas', () => {
    const { nodeRegistry } = createBuiltinRegistries();
    const all = nodeRegistry.getAll();

    expect(all.length).toBe(BUILTIN_SCHEMAS.length);
    expect(all.length).toBeGreaterThanOrEqual(35);
  });

  it('registers all built-in executors', () => {
    const { executorRegistry } = createBuiltinRegistries();
    const types = executorRegistry.getRegisteredTypes();

    expect(types.length).toBe(BUILTIN_EXECUTORS.length);
  });

  it('has all expected categories', () => {
    const { nodeRegistry } = createBuiltinRegistries();
    const categories = nodeRegistry.getCategories();

    expect(categories).toContain('Input');
    expect(categories).toContain('Process');
    expect(categories).toContain('Output');
    expect(categories).toContain('Logic');
    expect(categories).toContain('Text');
    expect(categories).toContain('Data');
    expect(categories).toContain('Utility');
    expect(categories).toContain('Convert');
    expect(categories).toContain('AI');
  });

  it('can look up specific node schemas', () => {
    const { nodeRegistry } = createBuiltinRegistries();

    const math = nodeRegistry.get('Math');
    expect(math).toBeDefined();
    expect(math!.title).toBe('Math');
    expect(math!.inputs).toHaveLength(2);
    expect(math!.outputs).toHaveLength(1);
    expect(math!.parameters.length).toBeGreaterThan(0);

    const llm = nodeRegistry.get('LLMChat');
    expect(llm).toBeDefined();
    expect(llm!.category).toBe('AI');
    expect(llm!.color).toBe('#10a37f');
  });

  it('every schema has a matching executor', () => {
    const { nodeRegistry, executorRegistry } = createBuiltinRegistries();

    for (const schema of nodeRegistry.getAll()) {
      expect(executorRegistry.has(schema.type)).toBe(true);
    }
  });
});

describe('NodeTypeRegistry', () => {
  it('register and unregister', () => {
    const registry = new NodeTypeRegistry();
    const schema = NodeSchemaBuilder
      .create('Custom', 'Custom')
      .category('Test')
      .build();

    registry.register(schema);
    expect(registry.has('Custom')).toBe(true);

    registry.unregister('Custom');
    expect(registry.has('Custom')).toBe(false);
  });

  it('clear removes all', () => {
    const registry = new NodeTypeRegistry();
    registry.register(NodeSchemaBuilder.create('A', 'A').category('X').build());
    registry.register(NodeSchemaBuilder.create('B', 'B').category('X').build());

    expect(registry.getAll()).toHaveLength(2);

    registry.clear();
    expect(registry.getAll()).toHaveLength(0);
  });
});

describe('PluginManager', () => {
  it('install and uninstall plugin', () => {
    const nodeRegistry = new NodeTypeRegistry();
    const executorRegistry = new ExecutorRegistry();
    const pluginManager = new PluginManager(nodeRegistry, executorRegistry);

    const plugin = {
      id: 'test-plugin',
      name: 'Test Plugin',
      schemas: [
        NodeSchemaBuilder
          .create('PluginNode', 'Plugin Node')
          .category('Plugin')
          .build(),
      ],
      executors: [
        {
          type: 'PluginNode',
          executor: async () => ({ outputs: {} }),
        },
      ],
    };

    pluginManager.install(plugin);

    expect(nodeRegistry.has('PluginNode')).toBe(true);
    expect(executorRegistry.has('PluginNode')).toBe(true);
    expect(pluginManager.isInstalled('test-plugin')).toBe(true);

    pluginManager.uninstall('test-plugin');

    expect(nodeRegistry.has('PluginNode')).toBe(false);
    expect(executorRegistry.has('PluginNode')).toBe(false);
    expect(pluginManager.isInstalled('test-plugin')).toBe(false);
  });
});
