import { test, expect } from '../../src/fixtures/test';
import { products, ALL_PRODUCTS } from '../../src/data/products';
import { sortedCopy } from '../../src/utils/format';

test.describe('Inventory', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.expectLoaded();
  });

  test('lists every product with a name, price and image', { tag: ['@smoke'] }, async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(ALL_PRODUCTS.length);
    expect(sortedCopy(await inventoryPage.names())).toEqual(sortedCopy([...ALL_PRODUCTS]));
    for (const price of await inventoryPage.prices()) {
      expect(price).toBeGreaterThan(0);
    }
    // Every product should have its own image (catches the "same image everywhere" defect).
    const sources = await inventoryPage.itemImages.evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src')));
    expect(new Set(sources).size).toBe(ALL_PRODUCTS.length);
  });

  test.describe('sorting', () => {
    test('name A to Z', { tag: ['@regression'] }, async ({ inventoryPage }) => {
      await inventoryPage.sortBy('az');
      const names = await inventoryPage.names();
      expect(names).toEqual(sortedCopy(names, (a, b) => a.localeCompare(b)));
    });

    test('name Z to A', { tag: ['@regression'] }, async ({ inventoryPage }) => {
      await inventoryPage.sortBy('za');
      const names = await inventoryPage.names();
      expect(names).toEqual(sortedCopy(names, (a, b) => b.localeCompare(a)));
    });

    test('price low to high', { tag: ['@regression'] }, async ({ inventoryPage }) => {
      await inventoryPage.sortBy('lohi');
      const prices = await inventoryPage.prices();
      expect(prices).toEqual(sortedCopy(prices, (a, b) => a - b));
    });

    test('price high to low', { tag: ['@regression'] }, async ({ inventoryPage }) => {
      await inventoryPage.sortBy('hilo');
      const prices = await inventoryPage.prices();
      expect(prices).toEqual(sortedCopy(prices, (a, b) => b - a));
    });
  });

  test('product detail page matches the listing', { tag: ['@regression'] }, async ({ inventoryPage, page }) => {
    const index = (await inventoryPage.names()).indexOf(products.fleeceJacket);
    const listedPrice = (await inventoryPage.prices())[index];

    await inventoryPage.openProduct(products.fleeceJacket);
    await expect(page).toHaveURL(/inventory-item\.html\?id=\d+/);
    await expect(page.getByTestId('inventory-item-name')).toHaveText(products.fleeceJacket);
    await expect(page.getByTestId('inventory-item-price')).toHaveText(`$${listedPrice.toFixed(2)}`);
  });
});
