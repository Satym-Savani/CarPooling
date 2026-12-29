import type { Ride } from '@sahyatra/types';
import { formatINR } from '@sahyatra/utils';
import Link from 'next/link';

interface RideCardProps {
  ride: Ride;
  onViewRide?: (rideId: string) => void;
}

export function RideCard({ ride }: RideCardProps) {
  const isSoldOut = ride.seatsLeft <= 0;

  return (
    <article
      className={`bg-surface-card rounded-lg p-gutter-lg shadow-card border flex flex-col gap-gutter-md transition-colors duration-state-change hover:border-primary/60 ${
        ride.featured ? 'border-primary/40' : 'border-outline-variant/50'
      }`}
    >
      <div className="grid grid-cols-12 gap-gutter-md items-center">
        {/* Route & Times */}
        <div className="col-span-12 md:col-span-8 flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm md:gap-gutter-md">
            <div className="shrink-0">
              <span className="font-headline text-headline-sm text-secondary tabular-nums block">
                {ride.departureTime}
              </span>
              <span className="text-body-sm text-on-surface-variant block whitespace-nowrap">
                {ride.origin} · {ride.pickupPoint}
              </span>
            </div>

            <div className="flex-1 flex flex-col items-center px-gutter-xs min-w-[120px]">
              <span className="text-label-sm text-outline tabular-nums">{ride.duration}</span>
              <div className="w-full flex items-center gap-1 my-1">
                <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                <div className="flex-1 h-0.5 bg-outline-variant" />
                <span className="w-2 h-2 rounded-full bg-secondary shrink-0" />
              </div>
              <span className="text-label-sm text-primary text-center leading-tight">
                {ride.via}
              </span>
            </div>

            <div className="text-right shrink-0">
              <span className="font-headline text-headline-sm text-secondary tabular-nums block">
                {ride.arrivalTime}
              </span>
              <span className="text-body-sm text-on-surface-variant block whitespace-nowrap">
                {ride.destination} · {ride.dropoffPoint}
              </span>
            </div>
          </div>
        </div>

        {/* Price & CTA */}
        <div className="col-span-12 md:col-span-4 md:border-l md:border-outline-variant/40 md:pl-gutter-lg flex md:flex-col items-center md:items-end justify-between gap-gutter-xs">
          <div className="text-left md:text-right">
            <span className="font-headline text-headline-md text-primary tabular-nums block">
              {formatINR(ride.pricePerSeat)}
            </span>
            <span className="text-label-sm text-outline tabular-nums">
              {isSoldOut
                ? 'Sold out'
                : `per seat · ${ride.seatsLeft} ${ride.seatsLeft === 1 ? 'seat' : 'seats'} left`}
            </span>
          </div>
          {isSoldOut ? (
            <button
              type="button"
              disabled
              className="inline-flex items-center justify-center min-h-[40px] px-gutter-lg rounded-md font-label text-label-lg bg-surface-container text-outline cursor-not-allowed"
            >
              Full
            </button>
          ) : (
            <Link
              href={`/rides/${encodeURIComponent(ride.id)}`}
              className="inline-flex items-center justify-center min-h-[40px] px-gutter-lg rounded-md font-label text-label-lg transition-colors duration-state-change bg-primary text-on-primary hover:bg-secondary"
            >
              View ride
            </Link>
          )}
        </div>
      </div>

      {/* Driver & Vehicle Footer */}
      <footer className="pt-gutter-sm border-t border-outline-variant/40 flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <img
            src={ride.driver.avatar || '/images/driver_aarav.jpg'}
            alt={ride.driver.name}
            className="w-10 h-10 rounded-full object-cover shrink-0"
          />
          <div>
            <div className="flex items-center gap-gutter-xs">
              <span className="text-title-sm text-secondary font-semibold">{ride.driver.name}</span>
              {ride.driver.verified && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-sm">
                  <span className="material-symbols-outlined text-label-sm icon-filled" aria-hidden="true">
                    verified
                  </span>
                  <span>Verified</span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-gutter-sm text-body-sm text-on-surface-variant tabular-nums">
              <span className="flex items-center gap-0.5 text-primary font-semibold">
                <span className="material-symbols-outlined text-label-md icon-filled" aria-hidden="true">
                  star
                </span>
                {ride.driver.rating.toFixed(1)}
              </span>
              <span>({ride.driver.reviewCount} reviews)</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-md text-body-sm text-on-surface-variant">
          <span className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-title-md text-secondary" aria-hidden="true">
              directions_car
            </span>
            <span>
              {ride.vehicle.model}
              {ride.vehicle.ac ? ' · AC' : ''}
            </span>
          </span>
          {ride.instantBook ? (
            <span className="flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                bolt
              </span>
              <span>Instant book</span>
            </span>
          ) : (
            <span className="flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-title-md text-secondary" aria-hidden="true">
                luggage
              </span>
              <span>{ride.vehicle.luggage}</span>
            </span>
          )}
        </div>
      </footer>
    </article>
  );
}
