import type { Booking } from '../src/api/BookingClient';

/** Builds a valid booking; the unique last name keeps parallel runs apart on the shared demo server. */
export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    firstname: 'Playwright',
    lastname: `Test-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: '2027-01-10', checkout: '2027-01-14' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
