import { test as base, expect } from '@playwright/test';
import { BookingClient } from './api/BookingClient';
import { config } from './config';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { InventoryPage } from './pages/InventoryPage';
import { LoginPage } from './pages/LoginPage';

interface Fixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  /** Inventory page after a UI login as `user`. */
  loggedInInventory: InventoryPage;
  /** Demo account used by `loggedInInventory`; override with test.use({ user: '...' }). */
  user: string;
  bookingApi: BookingClient;
  /** A valid Restful Booker auth token. */
  authToken: string;
}

export const test = base.extend<Fixtures>({
  user: ['standard_user', { option: true }],
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  loggedInInventory: async ({ loginPage, inventoryPage, user }, use) => {
    await loginPage.goto();
    await loginPage.login(user, config.saucePassword);
    await expect(inventoryPage.title).toHaveText('Products');
    await use(inventoryPage);
  },
  bookingApi: async ({ request }, use) => use(new BookingClient(request)),
  authToken: async ({ bookingApi }, use) => {
    const token = await bookingApi.createToken(config.bookerUsername, config.bookerPassword);
    expect(token, 'auth token for the configured API user').toBeTruthy();
    await use(token as string);
  },
});

export { expect };
