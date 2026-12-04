import { expect, type Locator, type Page } from '@playwright/test';
import { parsePrice } from './price';

export interface CustomerInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/** Covers the three checkout steps: information, overview and confirmation. */
export class CheckoutPage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly error: Locator;
  readonly itemPrices: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly finishButton: Locator;
  readonly completeHeader: Locator;

  constructor(page: Page) {
    this.firstName = page.getByTestId('firstName');
    this.lastName = page.getByTestId('lastName');
    this.postalCode = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.error = page.getByTestId('error');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.subtotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.completeHeader = page.getByTestId('complete-header');
  }

  async fillCustomerInfo(info: CustomerInfo): Promise<void> {
    // In WebKit the React form sometimes drops a value typed into an earlier field,
    // so confirm all three values stuck before submitting, and re-fill if not.
    await expect(async () => {
      await this.firstName.fill(info.firstName);
      await this.lastName.fill(info.lastName);
      await this.postalCode.fill(info.postalCode);
      await expect(this.firstName).toHaveValue(info.firstName, { timeout: 1_000 });
      await expect(this.lastName).toHaveValue(info.lastName, { timeout: 1_000 });
      await expect(this.postalCode).toHaveValue(info.postalCode, { timeout: 1_000 });
    }).toPass({ timeout: 10_000 });
    await this.continueButton.click();
  }

  async amounts(): Promise<{ items: number[]; subtotal: number; tax: number; total: number }> {
    // innerText() waits for the overview to render; allTextContents() would not.
    const subtotal = parsePrice(await this.subtotal.innerText());
    return {
      items: (await this.itemPrices.allTextContents()).map(parsePrice),
      subtotal,
      tax: parsePrice(await this.tax.innerText()),
      total: parsePrice(await this.total.innerText()),
    };
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
