'use client';

import { formatDateLabel, formatINR } from '@sahyatra/utils';
import Link from 'next/link';
import { useSahyatra } from '@/components/SahyatraProvider';

export default function BookingsPage() {
  const { bookings } = useSahyatra();

  return (
    <main className="flex-1 max-w-5xl mx-auto w-full px-page-margin-mobile md:px-page-margin py-gutter-xl">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md mb-gutter-lg">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-secondary">
            My bookings
          </h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            Your confirmed CarPooling seats and booking references.
          </p>
        </div>
        <Link
          href="/rides"
          className="inline-flex items-center gap-gutter-xs min-h-[40px] px-gutter-md rounded-md bg-surface-container-low text-secondary text-label-md hover:bg-surface-container"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
          <span>Back to rides</span>
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-surface-card rounded-lg p-gutter-xl border border-outline-variant/50 text-center flex flex-col items-center gap-gutter-md">
          <span className="material-symbols-outlined text-primary text-display-lg-mobile" aria-hidden="true">
            confirmation_number
          </span>
          <p className="text-body-md text-on-surface-variant">You haven't booked any rides yet.</p>
          <Link
            href="/rides"
            className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg bg-primary text-on-primary rounded-md font-label text-label-lg"
          >
            Browse available rides
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          {bookings.map((b) => (
            <article
              key={b.bookingId}
              className="bg-surface-card rounded-lg p-gutter-lg shadow-card border border-outline-variant/50 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="font-mono text-mono-md px-2 py-0.5 rounded bg-primary-container text-on-primary-container">
                    {b.bookingId}
                  </span>
                  <span className="text-label-sm text-primary font-semibold">
                    Confirmed · {b.paymentMethod}
                  </span>
                </div>
                <h2 className="font-headline text-title-lg text-secondary mt-1">
                  {b.origin} → {b.destination}
                </h2>
                <p className="text-body-sm text-on-surface-variant tabular-nums">
                  {formatDateLabel(b.date)} · {b.departureTime} · {b.pickupPoint} to {b.dropoffPoint}
                </p>
                <p className="text-body-sm text-outline">
                  Driver: {b.driverName} · {b.seats} {b.seats === 1 ? 'seat' : 'seats'}
                </p>
              </div>
              <div className="sm:text-right shrink-0 flex flex-col sm:items-end gap-1.5">
                <span className="font-headline text-headline-sm text-primary tabular-nums block">
                  {formatINR(b.totalPrice)}
                </span>
                <span className="text-label-sm text-outline">Paid in full</span>
                <Link
                  href={`/rides/${encodeURIComponent(b.rideId)}`}
                  className="text-label-sm text-primary font-semibold hover:underline"
                >
                  View ride details →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
