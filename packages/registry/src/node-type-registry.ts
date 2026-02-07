import type { NodeSchema } from '@node-core/schema';

export class NodeTypeRegistry {
  private types: Map<string, NodeSchema> = new Map();

  register(schema: NodeSchema): void {
    this.types.set(schema.type, schema);
  }

  get(type: string): NodeSchema | undefined {
    return this.types.get(type);
  }

  has(type: string): boolean {
    return this.types.has(type);
  }

  getAll(): NodeSchema[] {
    return Array.from(this.types.values());
  }

  getByCategory(category: string): NodeSchema[] {
    return this.getAll().filter(s => s.category === category);
  }

  getCategories(): string[] {
    const categories = new Set(this.getAll().map(s => s.category));
    return Array.from(categories);
  }

  unregister(type: string): boolean {
    return this.types.delete(type);
  }

  clear(): void {
    this.types.clear();
  }
}
