import { NextResponse } from 'next/server';
import type { CreateBookingInput } from '@sahyatra/schemas';
import { createBooking, listBookings } from '@/services/bookingService';

export async function GET() {
  return NextResponse.json({ bookings: listBookings() });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateBookingInput;
    const result = createBooking(body);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Booking failed' },
      { status: 400 },
    );
  }
}
