import { test, expect } from '../../src/fixtures/test';
import { env } from '../../src/config/env';
import { users, loginErrors } from '../../src/data/users';

// Login tests start logged out.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in and log out', { tag: ['@smoke'] }, async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(users.standard, env.password);
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.items).toHaveCount(6);

    await inventoryPage.logout();
    await expect(page).toHaveURL(/saucedemo\.com\/?$|\/$/);
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('locked out user sees an error', { tag: ['@regression'] }, async ({ loginPage }) => {
    await loginPage.login(users.lockedOut, env.password);
    await loginPage.expectError(loginErrors.lockedOut);
  });

  const invalidCases = [
    { name: 'wrong password', username: users.standard, password: 'wrong_password', error: loginErrors.invalid },
    { name: 'unknown user', username: 'no_such_user', password: env.password, error: loginErrors.invalid },
    { name: 'empty username', username: '', password: env.password, error: loginErrors.usernameRequired },
    { name: 'empty password', username: users.standard, password: '', error: loginErrors.passwordRequired },
  ];

  for (const { name, username, password, error } of invalidCases) {
    test(`rejects login with ${name}`, { tag: ['@regression'] }, async ({ loginPage, page }) => {
      await loginPage.login(username, password);
      await loginPage.expectError(error);
      await expect(page).not.toHaveURL(/inventory/);
    });
  }

  test('protected pages redirect to login when logged out', { tag: ['@regression'] }, async ({ page, loginPage }) => {
    await page.goto('/inventory.html');
    await loginPage.expectError(/You can only access '\/inventory\.html' when you are logged in/);
  });
});
