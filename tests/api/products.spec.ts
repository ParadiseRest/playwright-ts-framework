import { test, expect } from '../../src/fixtures/test';
import { BaseClient } from '../../src/api/BaseClient';
import type { Product, ProductList } from '../../src/api/types';
import { expectSchema } from '../../src/utils/schema';

const productSchema = {
  id: 'number',
  title: 'string',
  description: 'string',
  category: 'string',
  price: 'number',
  rating: 'number',
  stock: 'number',
} as const;

test.describe('Products API', () => {
  test('GET /products returns a paginated list', { tag: ['@smoke', '@api'] }, async ({ productsApi }) => {
    const body = await BaseClient.json<ProductList>(await productsApi.list({ limit: 10, skip: 10 }));

    expectSchema(body, { products: 'array', total: 'number', skip: 'number', limit: 'number' }, 'list');
    expect(body.products).toHaveLength(10);
    expect(body.skip).toBe(10);
    expect(body.products[0].id).toBe(11);
    body.products.forEach((p) => expectSchema(p, productSchema, `product ${p.id}`));
  });

  test('GET /products/:id returns one product', { tag: ['@smoke', '@api'] }, async ({ productsApi }) => {
    const product = await BaseClient.json<Product>(await productsApi.byId(1));
    expectSchema(product, productSchema, 'product');
    expect(product.id).toBe(1);
    expect(product.price).toBeGreaterThan(0);
  });

  test('GET /products/:id with an unknown id returns 404', { tag: ['@api', '@negative'] }, async ({ productsApi }) => {
    const body = await BaseClient.json<{ message: string }>(await productsApi.byId(999999), 404);
    expect(body.message).toContain('999999');
  });

  test('select limits the returned fields', { tag: ['@api'] }, async ({ productsApi }) => {
    const body = await BaseClient.json<ProductList>(await productsApi.list({ limit: 5, select: 'title,price' }));
    for (const product of body.products) {
      expect(Object.keys(product).sort()).toEqual(['id', 'price', 'title']);
    }
  });

  test('sortBy price orders results ascending and descending', { tag: ['@api'] }, async ({ productsApi }) => {
    for (const order of ['asc', 'desc'] as const) {
      const body = await BaseClient.json<ProductList>(
        await productsApi.list({ limit: 30, sortBy: 'price', order, select: 'price' }),
      );
      const prices = body.products.map((p) => p.price);
      const expected = [...prices].sort((a, b) => (order === 'asc' ? a - b : b - a));
      expect(prices, `prices should be ${order}`).toEqual(expected);
    }
  });

  test('search returns matching products', { tag: ['@api'] }, async ({ productsApi }) => {
    const body = await BaseClient.json<ProductList>(await productsApi.search('phone'));
    expect(body.total).toBeGreaterThan(0);
    for (const p of body.products) {
      expect(`${p.title} ${p.description} ${p.category}`.toLowerCase()).toContain('phone');
    }
  });

  test('category filter only returns that category', { tag: ['@api'] }, async ({ productsApi }) => {
    const categories = await BaseClient.json<{ slug: string }[]>(await productsApi.categories());
    expect(categories.length).toBeGreaterThan(0);

    const slug = categories[0].slug;
    const body = await BaseClient.json<ProductList>(await productsApi.byCategory(slug));
    expect(body.products.length).toBeGreaterThan(0);
    body.products.forEach((p) => expect(p.category).toBe(slug));
  });

  test.describe('write operations (simulated by the API)', () => {
    test('POST creates a product', { tag: ['@api'] }, async ({ productsApi }) => {
      const payload = { title: `QA test product ${Date.now()}`, price: 19.99, category: 'test' };
      const response = await productsApi.create(payload);
      expect(response.ok()).toBeTruthy();
      const created = (await response.json()) as Product;
      expect(created.id).toEqual(expect.any(Number));
      expect(created).toMatchObject(payload);
    });

    test('PUT updates a product', { tag: ['@api'] }, async ({ productsApi }) => {
      const updated = await BaseClient.json<Product>(await productsApi.update(1, { title: 'Updated title' }));
      expect(updated.id).toBe(1);
      expect(updated.title).toBe('Updated title');
    });

    test('DELETE marks a product as deleted', { tag: ['@api'] }, async ({ productsApi }) => {
      const deleted = await BaseClient.json<Product & { isDeleted: boolean; deletedOn: string }>(
        await productsApi.remove(1),
      );
      expect(deleted.isDeleted).toBe(true);
      expect(Date.parse(deleted.deletedOn)).not.toBeNaN();
    });
  });
});
