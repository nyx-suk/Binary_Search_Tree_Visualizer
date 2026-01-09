import { describe, it, expect } from 'vitest';
import { a } from './simple';

describe('simple import', () => {
  it('imports a', () => {
    expect(a).toBe(1);
  });
});