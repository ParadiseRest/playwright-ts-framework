import { test, expect } from '../../src/fixtures/test';
import { products } from '../../src/data/products';

test.describe('Cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('add and remove items updates the badge', { tag: ['@smoke'] }, async ({ inventoryPage }) => {
    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.addToCart(products.bikeLight);
    await expect(inventoryPage.cartBadge).toHaveText('2');

    await inventoryPage.removeFromCart(products.backpack);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.removeFromCart(products.bikeLight);
    await expect(inventoryPage.cartBadge).toBeHidden();
  });

  test('cart shows the selected items and prices', { tag: ['@regression'] }, async ({ inventoryPage, cartPage }) => {
    const chosen = [products.boltTShirt, products.onesie];
    for (const name of chosen) await inventoryPage.addToCart(name);

    await inventoryPage.openCart();
    await cartPage.expectLoaded();
    expect(await cartPage.names()).toEqual(chosen);
    await expect(cartPage.items).toHaveCount(chosen.length);
  });

  test('cart persists across page reloads', { tag: ['@regression'] }, async ({ inventoryPage, cartPage, page }) => {
    await inventoryPage.addToCart(products.redTShirt);
    await page.reload();
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.openCart();
    expect(await cartPage.names()).toEqual([products.redTShirt]);
  });

  test('removing from the cart page empties it', { tag: ['@regression'] }, async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.openCart();
    await cartPage.remove(products.backpack);
    await expect(cartPage.items).toHaveCount(0);
    await expect(cartPage.cartBadge).toBeHidden();
  });
});
