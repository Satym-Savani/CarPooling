'use client';

import Link from 'next/link';
import { useSahyatra } from '@/components/SahyatraProvider';

export default function PassengerDashboardPage() {
  const { user, bookings, openPublishModal } = useSahyatra();

  return (
    <main className="flex-1 max-w-5xl mx-auto w-full px-page-margin-mobile md:px-page-margin py-gutter-xl flex flex-col gap-gutter-lg">
      <div className="bg-surface-card rounded-lg p-gutter-lg border border-outline-variant/50 shadow-card flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-sm text-secondary">
            {user ? `Namaste, ${user.name}` : 'Passenger Dashboard'}
          </h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            {user ? user.phone : 'Manage your upcoming seats, saved Gujarat routes, and verification status.'}
          </p>
        </div>
        <div className="flex gap-gutter-sm">
          <Link
            href="/rides"
            className="inline-flex items-center min-h-[40px] px-gutter-lg rounded-md bg-primary text-on-primary font-label text-label-md"
          >
            Find a ride
          </Link>
          <button
            type="button"
            onClick={openPublishModal}
            className="inline-flex items-center min-h-[40px] px-gutter-lg rounded-md border border-outline-variant text-secondary font-label text-label-md"
          >
            Offer a ride
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        <Link
          href="/bookings"
          className="bg-surface-card rounded-lg p-gutter-lg border border-outline-variant/50 shadow-card hover:border-primary transition-colors"
        >
          <span className="text-label-md text-outline">Confirmed seats</span>
          <p className="font-headline text-headline-md text-primary tabular-nums mt-1">{bookings.length}</p>
          <span className="text-body-sm text-on-surface-variant">View all bookings →</span>
        </Link>
        <div className="bg-surface-card rounded-lg p-gutter-lg border border-outline-variant/50 shadow-card">
          <span className="text-label-md text-outline">Verification status</span>
          <p className="font-headline text-title-lg text-secondary mt-1">
            {user?.verified ? 'Aadhaar & Mobile Verified' : 'Guest Session'}
          </p>
          <span className="text-body-sm text-on-surface-variant">Trusted CarPooling community</span>
        </div>
      </div>
    </main>
  );
}
