import type { CreatedBooking } from '../../src/api/BookingClient';
import { expect, test } from '../../src/fixtures';
import { buildBooking } from '../../test-data/booking';

test.describe('Booking API', () => {
  test('health check answers 201', async ({ request }) => {
    const response = await request.get('/ping');
    expect(response.status()).toBe(201);
  });

  test('rejects bad credentials', async ({ bookingApi }) => {
    expect(await bookingApi.createToken('admin', 'wrong-password')).toBeUndefined();
  });

  test('creates a booking and reads it back', async ({ bookingApi }) => {
    const booking = buildBooking();

    const created = await bookingApi.create(booking);
    expect(created.status()).toBe(200);
    const body = (await created.json()) as CreatedBooking;
    expect(body.bookingid).toEqual(expect.any(Number));
    expect(body.booking).toEqual(booking);

    const fetched = await bookingApi.get(body.bookingid);
    expect(fetched.status()).toBe(200);
    expect(await fetched.json()).toEqual(booking);
  });

  test('finds a booking by guest name', async ({ bookingApi }) => {
    const booking = buildBooking();
    const { bookingid } = (await (await bookingApi.create(booking)).json()) as CreatedBooking;

    const response = await bookingApi.list({ firstname: booking.firstname, lastname: booking.lastname });
    expect(response.status()).toBe(200);
    expect(await response.json()).toContainEqual({ bookingid });
  });

  test('updates a booking fully and partially with a token', async ({ bookingApi, authToken }) => {
    const { bookingid } = (await (await bookingApi.create(buildBooking())).json()) as CreatedBooking;

    const replacement = buildBooking({ totalprice: 420, depositpaid: false });
    const put = await bookingApi.update(bookingid, replacement, authToken);
    expect(put.status()).toBe(200);
    expect(await put.json()).toEqual(replacement);

    const patch = await bookingApi.patch(bookingid, { additionalneeds: 'Late checkout' }, authToken);
    expect(patch.status()).toBe(200);
    expect(await patch.json()).toEqual({ ...replacement, additionalneeds: 'Late checkout' });
  });

  test('refuses changes without a token', async ({ bookingApi }) => {
    const booking = buildBooking();
    const { bookingid } = (await (await bookingApi.create(booking)).json()) as CreatedBooking;

    expect((await bookingApi.update(bookingid, buildBooking())).status()).toBe(403);
    expect((await bookingApi.delete(bookingid)).status()).toBe(403);
    expect(await (await bookingApi.get(bookingid)).json()).toEqual(booking);
  });

  test('deletes a booking with a token', async ({ bookingApi, authToken }) => {
    const { bookingid } = (await (await bookingApi.create(buildBooking())).json()) as CreatedBooking;

    // Restful Booker answers 201 Created on a successful delete.
    expect((await bookingApi.delete(bookingid, authToken)).status()).toBe(201);
    expect((await bookingApi.get(bookingid)).status()).toBe(404);
  });
});
