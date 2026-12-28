import type { Booking, PaymentRecord, Ride, RideSearchQuery } from '@sahyatra/types';

export class SahyatraApiClient {
  constructor(private readonly baseUrl = '') {}

  async searchRides(query: RideSearchQuery = {}): Promise<Ride[]> {
    const params = new URLSearchParams();
    if (query.from) params.set('from', query.from);
    if (query.to) params.set('to', query.to);
    if (query.date) params.set('date', query.date);
    if (query.seats) params.set('seats', String(query.seats));
    const res = await fetch(`${this.baseUrl}/api/rides?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch rides');
    const data = (await res.json()) as { rides: Ride[] };
    return data.rides;
  }

  async createRide(payload: Record<string, unknown>): Promise<Ride> {
    const res = await fetch(`${this.baseUrl}/api/rides`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to publish ride');
    const data = (await res.json()) as { ride: Ride };
    return data.ride;
  }

  async listBookings(): Promise<Booking[]> {
    const res = await fetch(`${this.baseUrl}/api/bookings`);
    if (!res.ok) throw new Error('Failed to fetch bookings');
    const data = (await res.json()) as { bookings: Booking[] };
    return data.bookings;
  }

  async createBooking(payload: Record<string, unknown>): Promise<{ booking: Booking; payment: PaymentRecord }> {
    const res = await fetch(`${this.baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error || 'Booking failed');
    }
    return (await res.json()) as { booking: Booking; payment: PaymentRecord };
  }
}
