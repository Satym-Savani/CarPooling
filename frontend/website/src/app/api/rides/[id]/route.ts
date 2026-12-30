import { NextResponse } from 'next/server';
import { getRideById } from '@/services/rideService';

const BACKEND_URL = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  try {
    const res = await fetch(`${BACKEND_URL}/api/rides/${encodeURIComponent(id)}`, {
      signal: AbortSignal.timeout(1000),
    });
    if (res.ok) {
      const data = await res.json();
      return NextResponse.json(data);
    }
  } catch {
    // Fallback to local service if backend server is offline
  }

  const ride = getRideById(id);
  if (!ride) {
    return NextResponse.json({ error: 'Ride not found' }, { status: 404 });
  }

  return NextResponse.json({ ride });
}
