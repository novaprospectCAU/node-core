import type { NodeSchema } from '@node-core/schema';
import type { NodeExecutor } from './executor-registry.js';
import type { NodeTypeRegistry } from './node-type-registry.js';
import type { ExecutorRegistry } from './executor-registry.js';

export interface NodeCorePlugin {
  id: string;
  name: string;
  schemas: NodeSchema[];
  executors: Array<{ type: string; executor: NodeExecutor }>;
}

export class PluginManager {
  private plugins: Map<string, NodeCorePlugin> = new Map();
  private nodeRegistry: NodeTypeRegistry;
  private executorRegistry: ExecutorRegistry;

  constructor(nodeRegistry: NodeTypeRegistry, executorRegistry: ExecutorRegistry) {
    this.nodeRegistry = nodeRegistry;
    this.executorRegistry = executorRegistry;
  }

  install(plugin: NodeCorePlugin): void {
    if (this.plugins.has(plugin.id)) {
      this.uninstall(plugin.id);
    }

    for (const schema of plugin.schemas) {
      this.nodeRegistry.register(schema);
    }

    for (const { type, executor } of plugin.executors) {
      this.executorRegistry.register(type, executor);
    }

    this.plugins.set(plugin.id, plugin);
  }

  uninstall(pluginId: string): void {
    const plugin = this.plugins.get(pluginId);
    if (!plugin) return;

    for (const schema of plugin.schemas) {
      this.nodeRegistry.unregister(schema.type);
    }

    for (const { type } of plugin.executors) {
      this.executorRegistry.unregister(type);
    }

    this.plugins.delete(pluginId);
  }

  getInstalled(): NodeCorePlugin[] {
    return Array.from(this.plugins.values());
  }

  isInstalled(pluginId: string): boolean {
    return this.plugins.has(pluginId);
  }
}
