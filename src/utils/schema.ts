import { expect } from '@playwright/test';

type FieldType = 'string' | 'number' | 'boolean' | 'object' | 'array';

/**
 * Lightweight response contract check: every listed field must exist with the
 * expected type. Keeps API tests honest without pulling in a schema library.
 */
export function expectSchema(body: unknown, schema: Record<string, FieldType>, label = 'response'): void {
  expect(body, `${label} should be an object`).toBeInstanceOf(Object);
  const record = body as Record<string, unknown>;
  for (const [field, type] of Object.entries(schema)) {
    const value = record[field];
    const actual = Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
    expect.soft(actual, `${label}.${field} should be ${type}`).toBe(type);
  }
}
