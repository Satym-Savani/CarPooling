'use client';

import { useSahyatra } from '@/components/SahyatraProvider';
import Link from 'next/link';

export default function OfferRidePage() {
  const { openPublishModal } = useSahyatra();

  return (
    <main className="flex-1 max-w-3xl mx-auto w-full px-page-margin-mobile py-section flex flex-col items-center text-center gap-gutter-md">
      <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-secondary">
        Offer a ride on your intercity route
      </h1>
      <p className="text-body-md text-on-surface-variant max-w-xl">
        Driving between Ahmedabad, Vadodara, Surat, Rajkot, or Mumbai? Share your empty seats and cover fuel &amp; toll costs.
      </p>
      <div className="flex flex-wrap gap-gutter-md mt-gutter-sm">
        <button
          type="button"
          onClick={openPublishModal}
          className="min-h-[48px] px-gutter-xl bg-primary text-on-primary rounded-md font-label text-label-lg hover:bg-secondary"
        >
          Publish a ride
        </button>
        <Link
          href="/rides"
          className="inline-flex items-center min-h-[48px] px-gutter-xl border border-outline-variant rounded-md font-label text-label-lg text-secondary hover:bg-surface-container-low"
        >
          Browse rides
        </Link>
      </div>
    </main>
  );
}
