import { NextResponse } from 'next/server';
import type { CreateRideInput } from '@sahyatra/schemas';
import { createRide, listRides } from '@/services/rideService';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get('from') || undefined;
  const to = searchParams.get('to') || undefined;
  const date = searchParams.get('date') || undefined;
  const seats = searchParams.get('seats') ? Number(searchParams.get('seats')) : undefined;

  const rides = listRides({ from, to, date, seats });
  return NextResponse.json({ rides });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateRideInput & { driverName?: string };
    const ride = createRide(body, body.driverName);
    return NextResponse.json({ ride }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Invalid ride data' },
      { status: 400 },
    );
  }
}
