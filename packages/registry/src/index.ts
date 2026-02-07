// Core registries
export { NodeTypeRegistry } from './node-type-registry.js';
export { ExecutorRegistry } from './executor-registry.js';
export type { ExecutionContext, ExecutionResult, NodeExecutor } from './executor-registry.js';
export { PluginManager } from './plugin-manager.js';
export type { NodeCorePlugin } from './plugin-manager.js';

// Built-in node schemas
import { inputNodeSchemas, inputNodeExecutors } from './built-in/input-nodes.js';
import { processNodeSchemas, processNodeExecutors } from './built-in/process-nodes.js';
import { logicNodeSchemas, logicNodeExecutors } from './built-in/logic-nodes.js';
import { textNodeSchemas, textNodeExecutors } from './built-in/text-nodes.js';
import { dataNodeSchemas, dataNodeExecutors } from './built-in/data-nodes.js';
import { utilityNodeSchemas, utilityNodeExecutors } from './built-in/utility-nodes.js';
import { convertNodeSchemas, convertNodeExecutors } from './built-in/convert-nodes.js';
import { outputNodeSchemas, outputNodeExecutors } from './built-in/output-nodes.js';
import { aiNodeSchemas, aiNodeExecutors } from './built-in/ai-nodes.js';

import { NodeTypeRegistry } from './node-type-registry.js';
import { ExecutorRegistry } from './executor-registry.js';

export const BUILTIN_SCHEMAS = [
  ...inputNodeSchemas,
  ...processNodeSchemas,
  ...logicNodeSchemas,
  ...textNodeSchemas,
  ...dataNodeSchemas,
  ...utilityNodeSchemas,
  ...convertNodeSchemas,
  ...outputNodeSchemas,
  ...aiNodeSchemas,
];

export const BUILTIN_EXECUTORS = [
  ...inputNodeExecutors,
  ...processNodeExecutors,
  ...logicNodeExecutors,
  ...textNodeExecutors,
  ...dataNodeExecutors,
  ...utilityNodeExecutors,
  ...convertNodeExecutors,
  ...outputNodeExecutors,
  ...aiNodeExecutors,
];

/**
 * Create registries pre-loaded with all built-in node types and executors
 */
export function createBuiltinRegistries(): {
  nodeRegistry: NodeTypeRegistry;
  executorRegistry: ExecutorRegistry;
} {
  const nodeRegistry = new NodeTypeRegistry();
  const executorRegistry = new ExecutorRegistry();

  for (const schema of BUILTIN_SCHEMAS) {
    nodeRegistry.register(schema);
  }

  for (const { type, executor } of BUILTIN_EXECUTORS) {
    executorRegistry.register(type, executor);
  }

  return { nodeRegistry, executorRegistry };
}
