import type { APIRequestContext, APIResponse } from '@playwright/test';

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
}

export interface CreatedBooking {
  bookingid: number;
  booking: Booking;
}

/** Thin wrapper over the Restful Booker endpoints. Returns raw responses so tests own the assertions. */
export class BookingClient {
  constructor(private readonly request: APIRequestContext) {}

  /** Returns the token, or undefined when the API rejects the credentials. */
  async createToken(username: string, password: string): Promise<string | undefined> {
    const response = await this.request.post('/auth', { data: { username, password } });
    const body = (await response.json()) as { token?: string; reason?: string };
    return body.token;
  }

  list(filter?: Partial<Pick<Booking, 'firstname' | 'lastname'>>): Promise<APIResponse> {
    return this.request.get('/booking', { params: filter });
  }

  create(booking: Booking): Promise<APIResponse> {
    return this.request.post('/booking', { data: booking });
  }

  get(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`);
  }

  update(id: number, booking: Booking, token?: string): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data: booking, headers: authHeader(token) });
  }

  patch(id: number, changes: Partial<Booking>, token?: string): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data: changes, headers: authHeader(token) });
  }

  delete(id: number, token?: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: authHeader(token) });
  }
}

function authHeader(token?: string): Record<string, string> {
  return token ? { Cookie: `token=${token}` } : {};
}
