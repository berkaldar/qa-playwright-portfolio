import { config } from '../../src/config';
import { expect, test } from '../../src/fixtures';
import { loginCases } from '../../test-data/users';

test.describe('Login', () => {
  for (const { title, username, password, error } of loginCases) {
    test(title, async ({ page, loginPage, inventoryPage }) => {
      await loginPage.goto();
      await loginPage.login(username, password ?? config.saucePassword);

      if (error) {
        await expect(loginPage.error).toHaveText(error);
        await expect(page).toHaveURL(/\/$/);
      } else {
        // performance_glitch_user is delayed on purpose by the demo app, so allow more than the 5 s default.
        await expect(inventoryPage.title).toHaveText('Products', { timeout: 15_000 });
        await expect(page).toHaveURL(/inventory\.html$/);
      }
    });
  }

  test('logout returns to the login page and ends the session', async ({ page, loggedInInventory, loginPage }) => {
    await loggedInInventory.logout();
    await expect(loginPage.loginButton).toBeVisible();

    await page.goto('/inventory.html');
    await expect(loginPage.error).toContainText("You can only access '/inventory.html' when you are logged in.");
  });
});
