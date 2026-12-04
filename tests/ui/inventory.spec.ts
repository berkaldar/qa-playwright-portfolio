import { expect, test } from '../../src/fixtures';
import type { SortOption } from '../../src/pages/InventoryPage';

const sortCases: { option: SortOption; label: string; by: 'name' | 'price'; descending: boolean }[] = [
  { option: 'az', label: 'name A to Z', by: 'name', descending: false },
  { option: 'za', label: 'name Z to A', by: 'name', descending: true },
  { option: 'lohi', label: 'price low to high', by: 'price', descending: false },
  { option: 'hilo', label: 'price high to low', by: 'price', descending: true },
];

test.describe('Inventory', () => {
  test('shows six products, each with a price', async ({ loggedInInventory }) => {
    await expect(loggedInInventory.items).toHaveCount(6);
    for (const price of await loggedInInventory.itemPrices()) {
      expect(price).toBeGreaterThan(0);
    }
  });

  for (const { option, label, by, descending } of sortCases) {
    test(`sorts by ${label}`, async ({ loggedInInventory }) => {
      await loggedInInventory.sortBy(option);

      if (by === 'name') {
        const names = await loggedInInventory.itemNames();
        const expected = [...names].sort((a, b) => a.localeCompare(b));
        expect(names).toEqual(descending ? expected.reverse() : expected);
      } else {
        const prices = await loggedInInventory.itemPrices();
        const expected = [...prices].sort((a, b) => a - b);
        expect(prices).toEqual(descending ? expected.reverse() : expected);
      }
    });
  }

  test('cart badge follows add and remove actions', async ({ loggedInInventory }) => {
    await expect(loggedInInventory.cartBadge).toBeHidden();

    await loggedInInventory.addToCart('Sauce Labs Backpack', 'Sauce Labs Fleece Jacket');
    await expect(loggedInInventory.cartBadge).toHaveText('2');

    await loggedInInventory.removeFromCart('Sauce Labs Backpack');
    await expect(loggedInInventory.cartBadge).toHaveText('1');

    await loggedInInventory.removeFromCart('Sauce Labs Fleece Jacket');
    await expect(loggedInInventory.cartBadge).toBeHidden();
  });
});
