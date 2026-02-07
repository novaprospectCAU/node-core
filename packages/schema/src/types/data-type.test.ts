import { describe, it, expect } from 'vitest';
import { dt, isTypeCompatible } from './data-type.js';

describe('dt helper', () => {
  it('creates simple type descriptor', () => {
    const t = dt('number');
    expect(t).toEqual({ base: 'number' });
  });

  it('creates generic type descriptor', () => {
    const t = dt('array', 'image');
    expect(t).toEqual({ base: 'array', generic: { base: 'image' } });
  });
});

describe('isTypeCompatible', () => {
  it('any is compatible with everything', () => {
    expect(isTypeCompatible(dt('number'), dt('any'))).toBe(true);
    expect(isTypeCompatible(dt('any'), dt('string'))).toBe(true);
    expect(isTypeCompatible(dt('any'), dt('any'))).toBe(true);
  });

  it('trigger only connects to trigger', () => {
    expect(isTypeCompatible(dt('trigger'), dt('trigger'))).toBe(true);
    expect(isTypeCompatible(dt('trigger'), dt('number'))).toBe(false);
    expect(isTypeCompatible(dt('string'), dt('trigger'))).toBe(false);
  });

  it('integer is subtype of number', () => {
    expect(isTypeCompatible(dt('integer'), dt('number'))).toBe(true);
    expect(isTypeCompatible(dt('number'), dt('integer'))).toBe(false);
  });

  it('exact match works', () => {
    expect(isTypeCompatible(dt('string'), dt('string'))).toBe(true);
    expect(isTypeCompatible(dt('number'), dt('number'))).toBe(true);
    expect(isTypeCompatible(dt('string'), dt('number'))).toBe(false);
  });

  it('generic types are checked recursively', () => {
    const arrayOfImage = { base: 'array' as const, generic: { base: 'image' as const } };
    const arrayOfString = { base: 'array' as const, generic: { base: 'string' as const } };
    const arrayOfAny = { base: 'array' as const, generic: { base: 'any' as const } };

    expect(isTypeCompatible(arrayOfImage, arrayOfImage)).toBe(true);
    expect(isTypeCompatible(arrayOfImage, arrayOfString)).toBe(false);
    expect(isTypeCompatible(arrayOfImage, arrayOfAny)).toBe(true);
  });

  it('array without generic matches array', () => {
    expect(isTypeCompatible(dt('array'), dt('array'))).toBe(true);
  });
});
