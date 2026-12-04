import { expect, test } from '../../src/fixtures';
import { baskets, missingFieldCases, validCustomer } from '../../test-data/checkout';

test.describe('Checkout', () => {
  for (const basket of baskets) {
    test(`buys ${basket.length} item(s) and the totals add up`, async ({
      loggedInInventory,
      cartPage,
      checkoutPage,
    }) => {
      const listedPrices = await Promise.all(basket.map((name) => loggedInInventory.priceOf(name)));
      await loggedInInventory.addToCart(...basket);
      await loggedInInventory.openCart();

      await expect(cartPage.items).toHaveCount(basket.length);
      expect((await cartPage.itemNames()).toSorted()).toEqual(basket.toSorted());
      await cartPage.checkout();
      await checkoutPage.fillCustomerInfo(validCustomer);

      const { items, subtotal, tax, total } = await checkoutPage.amounts();
      const expectedSubtotal = listedPrices.reduce((sum, price) => sum + price, 0);
      expect(items.toSorted()).toEqual(listedPrices.toSorted());
      expect(subtotal).toBeCloseTo(expectedSubtotal, 2);
      expect(total).toBeCloseTo(subtotal + tax, 2);

      await checkoutPage.finish();
      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      await expect(loggedInInventory.cartBadge).toBeHidden();
    });
  }

  for (const { missing, error } of missingFieldCases) {
    test(`requires ${missing}`, async ({ loggedInInventory, cartPage, checkoutPage }) => {
      await loggedInInventory.addToCart('Sauce Labs Backpack');
      await loggedInInventory.openCart();
      await cartPage.checkout();

      await checkoutPage.fillCustomerInfo({ ...validCustomer, [missing]: '' });
      await expect(checkoutPage.error).toHaveText(error);
      await expect(checkoutPage.finishButton).toBeHidden();
    });
  }
});
