import { test as setup } from '../../src/fixtures/test';
import { env, AUTH_FILE } from '../../src/config/env';
import { users } from '../../src/data/users';

/** Log in once and reuse the session in every UI test (no repeated logins). */
setup('authenticate as standard user', async ({ loginPage, inventoryPage, page }) => {
  await loginPage.goto();
  await loginPage.login(users.standard, env.password);
  await inventoryPage.expectLoaded();
  await page.context().storageState({ path: AUTH_FILE });
});
