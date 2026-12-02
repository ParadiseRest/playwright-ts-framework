import { test, expect } from '../../src/fixtures/test';
import { products } from '../../src/data/products';
import { buildCustomer, checkoutValidationCases } from '../../src/data/customers';
import { roundMoney } from '../../src/utils/format';

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('complete purchase end to end', { tag: ['@smoke', '@e2e'] }, async ({ inventoryPage, cartPage, checkoutPage }) => {
    await test.step('add two products', async () => {
      await inventoryPage.addToCart(products.backpack);
      await inventoryPage.addToCart(products.fleeceJacket);
      await expect(inventoryPage.cartBadge).toHaveText('2');
    });

    await test.step('go to checkout', async () => {
      await inventoryPage.openCart();
      await cartPage.expectLoaded();
      await cartPage.checkout();
    });

    await test.step('enter customer details', async () => {
      await checkoutPage.fillInformation(buildCustomer());
      await checkoutPage.expectOverview();
    });

    await test.step('verify order totals', async () => {
      const { items, subtotal, tax, total } = await checkoutPage.summary();
      expect(subtotal).toBe(roundMoney(items.reduce((sum, p) => sum + p, 0)));
      expect(tax).toBe(roundMoney(subtotal * 0.08));
      expect(total).toBe(roundMoney(subtotal + tax));
    });

    await test.step('place the order', async () => {
      await checkoutPage.finish();
      await checkoutPage.expectComplete();
      await expect(checkoutPage.cartBadge).toBeHidden();
    });
  });

  for (const { name, info, error } of checkoutValidationCases) {
    test(`information form validation: ${name}`, { tag: ['@regression'] }, async ({ inventoryPage, cartPage, checkoutPage }) => {
      await inventoryPage.addToCart(products.onesie);
      await inventoryPage.openCart();
      await cartPage.checkout();

      await checkoutPage.fillInformation(info);
      await expect(checkoutPage.error).toHaveText(error);
      await expect(checkoutPage.page).toHaveURL(/checkout-step-one\.html$/);
    });
  }

  test('cancel on overview returns to inventory and keeps the cart', { tag: ['@regression'] }, async ({ inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.addToCart(products.bikeLight);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.fillInformation(buildCustomer());
    await checkoutPage.expectOverview();

    await checkoutPage.cancelButton.click();
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });
});
