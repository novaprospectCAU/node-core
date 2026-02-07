import type { TypeDescriptor } from './data-type.js';

export interface PortSchema {
  id: string;
  label: string;
  direction: 'input' | 'output';
  type: TypeDescriptor;
  defaultValue?: unknown;
  required?: boolean;
  multi?: boolean;
  description?: string;
}
