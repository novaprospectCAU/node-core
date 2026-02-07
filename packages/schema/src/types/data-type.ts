/**
 * Base data types for ports and parameters
 */
export type DataType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'integer'
  | 'array'
  | 'object'
  | 'image'
  | 'any'
  | 'trigger';

/**
 * Structured type descriptor with generics and constraints
 */
export interface TypeDescriptor {
  base: DataType;
  /** Generic type parameter, e.g. Array<Image> */
  generic?: TypeDescriptor;
  nullable?: boolean;
  constraints?: TypeConstraints;
}

export interface TypeConstraints {
  min?: number;
  max?: number;
  step?: number;
  enum?: unknown[];
  pattern?: string;
}

/**
 * Helper to create a TypeDescriptor concisely
 */
export function dt(base: DataType, generic?: DataType): TypeDescriptor {
  const desc: TypeDescriptor = { base };
  if (generic) {
    desc.generic = { base: generic };
  }
  return desc;
}

/**
 * Check if sourceType can connect to targetType.
 * 'any' is compatible with everything.
 * 'trigger' only connects to 'trigger'.
 * 'number' is compatible with 'integer'.
 */
export function isTypeCompatible(
  source: TypeDescriptor,
  target: TypeDescriptor,
): boolean {
  // 'any' accepts everything
  if (target.base === 'any' || source.base === 'any') {
    return true;
  }

  // trigger only connects to trigger
  if (source.base === 'trigger' || target.base === 'trigger') {
    return source.base === target.base;
  }

  // integer is a subtype of number
  if (source.base === 'integer' && target.base === 'number') {
    return true;
  }

  // exact match
  if (source.base !== target.base) {
    return false;
  }

  // check generics if both have them
  if (source.generic && target.generic) {
    return isTypeCompatible(source.generic, target.generic);
  }

  return true;
}
