import { test, expect } from '../../src/fixtures/test';
import { env } from '../../src/config/env';
import { users } from '../../src/data/users';
import { ALL_PRODUCTS } from '../../src/data/products';

/**
 * Known defects are kept in the suite as expected failures (test.fail).
 * They stay visible in reports and turn red the moment the bug is fixed,
 * so the test can be promoted to a normal regression check.
 */
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Known defects', () => {
  test(
    'problem_user sees the same image for every product',
    {
      tag: ['@known-defect'],
      annotation: { type: 'defect', description: 'Product images all point to one broken asset for problem_user' },
    },
    async ({ loginPage, inventoryPage }) => {
      test.fail();
      await loginPage.goto();
      await loginPage.login(users.problem, env.password);
      await inventoryPage.expectLoaded();

      const sources = await inventoryPage.itemImages.evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src')));
      expect(new Set(sources).size).toBe(ALL_PRODUCTS.length);
    },
  );
});
