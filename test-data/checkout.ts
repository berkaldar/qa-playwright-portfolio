import type { CustomerInfo } from '../src/pages/CheckoutPage';

export const validCustomer: CustomerInfo = { firstName: 'Ada', lastName: 'Lovelace', postalCode: '06100' };

export const missingFieldCases: { missing: keyof CustomerInfo; error: string }[] = [
  { missing: 'firstName', error: 'Error: First Name is required' },
  { missing: 'lastName', error: 'Error: Last Name is required' },
  { missing: 'postalCode', error: 'Error: Postal Code is required' },
];

/** Product baskets for the end-to-end purchase test. */
export const baskets: string[][] = [
  ['Sauce Labs Backpack'],
  ['Sauce Labs Bike Light', 'Sauce Labs Bolt T-Shirt', 'Sauce Labs Onesie'],
];
