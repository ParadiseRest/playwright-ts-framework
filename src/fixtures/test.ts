import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ProductsClient } from '../api/ProductsClient';
import { AuthClient } from '../api/AuthClient';

type Pages = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
};

type Api = {
  productsApi: ProductsClient;
  authApi: AuthClient;
};

/**
 * Custom fixtures: tests ask for the page objects or API clients they need
 * and Playwright builds them per test, so specs stay short and isolated.
 */
export const test = base.extend<Pages & Api>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  productsApi: async ({ request }, use) => use(new ProductsClient(request)),
  authApi: async ({ request }, use) => use(new AuthClient(request)),
});

export { expect };
