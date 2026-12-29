import { RideDetailClient } from '@/components/RideDetailClient';
import { getRideById } from '@/services/rideService';

export const dynamic = 'force-dynamic';

export default async function RideDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ride = getRideById(id) || null;

  return <RideDetailClient initialRide={ride} rideId={id} />;
}
