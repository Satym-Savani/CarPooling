'use client';

import { formatDateLabel, formatINR } from '@sahyatra/utils';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState } from 'react';
import { GoogleRouteMap } from '@/components/GoogleRouteMap';
import { useSahyatra } from '@/components/SahyatraProvider';

function RideSearchMapContent() {
  const searchParams = useSearchParams();
  const { rides, showToast } = useSahyatra();

  const fromParam = searchParams.get('from') || 'Ahmedabad';
  const toParam = searchParams.get('to') || 'Mumbai';
  const dateParam = searchParams.get('date') || '2026-12-28';
  const seatsParam = Number(searchParams.get('seats') || '1');

  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [under700, setUnder700] = useState(false);

  const filteredRides = useMemo(() => {
    const matching = rides.filter((r) => {
      const matchFrom = !fromParam || r.origin.toLowerCase().includes(fromParam.toLowerCase());
      const matchTo = !toParam || r.destination.toLowerCase().includes(toParam.toLowerCase());
      if (!matchFrom || !matchTo) return false;
      if (verifiedOnly && !r.driver.verified) return false;
      if (under700 && r.pricePerSeat > 700) return false;
      if (r.seatsLeft < seatsParam) return false;
      return true;
    });
    return matching;
  }, [rides, fromParam, toParam, verifiedOnly, under700, seatsParam]);

  const [selectedRideId, setSelectedRideId] = useState<string | null>(null);
  const activeRideId =
    filteredRides.find((r) => r.id === selectedRideId)?.id || filteredRides[0]?.id || null;

  const listHref = useMemo(() => {
    const params = new URLSearchParams();
    if (fromParam) params.set('from', fromParam);
    if (toParam) params.set('to', toParam);
    if (dateParam) params.set('date', dateParam);
    if (seatsParam) params.set('seats', String(seatsParam));
    return `/rides?${params.toString()}`;
  }, [fromParam, toParam, dateParam, seatsParam]);

  const routeTitle = `${fromParam} → ${toParam}`;

  return (
    <div className="flex-1 flex flex-col bg-surface">
      {/* Search Summary & Map/List Bar */}
      <section className="bg-surface-card border-b border-outline-variant/50">
        <div className="max-w-7xl mx-auto px-page-margin-mobile md:px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-sm text-secondary">{routeTitle}</h1>
              <span className="px-gutter-sm py-0.5 rounded-full bg-surface-container-low text-secondary text-label-sm tabular-nums">
                {filteredRides.length} {filteredRides.length === 1 ? 'ride' : 'rides'}
              </span>
            </div>
            <span className="text-body-sm text-on-surface-variant tabular-nums">
              {formatDateLabel(dateParam)} · {seatsParam} {seatsParam === 1 ? 'passenger' : 'passengers'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setVerifiedOnly((prev) => !prev)}
              aria-pressed={verifiedOnly}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-gutter-md rounded-full text-label-md transition-colors duration-state-change ${
                verifiedOnly
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-surface-container-low text-secondary border border-outline-variant/70 hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-title-sm icon-filled" aria-hidden="true">
                verified_user
              </span>
              <span>Verified only</span>
            </button>

            <button
              type="button"
              onClick={() => setUnder700((prev) => !prev)}
              aria-pressed={under700}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-gutter-md rounded-full text-label-md tabular-nums transition-colors duration-state-change ${
                under700
                  ? 'bg-primary-container text-on-primary-container'
                  : 'bg-surface-container-low text-secondary border border-outline-variant/70 hover:bg-surface-container'
              }`}
            >
              <span>Under ₹700</span>
            </button>

            {/* List / Map View Switcher */}
            <div
              className="inline-flex items-center bg-surface-container-low p-1 rounded-md border border-outline-variant/50"
              role="group"
              aria-label="View mode"
            >
              <Link
                href={listHref}
                className="inline-flex items-center gap-1 px-gutter-md py-1 rounded-sm text-label-md text-on-surface-variant hover:text-secondary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  view_list
                </span>
                <span>List</span>
              </Link>
              <span className="inline-flex items-center gap-1 px-gutter-md py-1 rounded-sm bg-surface-card text-secondary shadow-sm text-label-md">
                <span className="material-symbols-outlined text-title-sm text-primary" aria-hidden="true">
                  map
                </span>
                <span>Map</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Split Screen: Ride Cards (Left) + Google Maps (Right) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-page-margin-mobile md:px-page-margin py-gutter-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Left Column: Selectable Ride Cards */}
          <section className="lg:col-span-5 flex flex-col gap-gutter-md" aria-label="Matching rides">
            <div className="flex items-center justify-between">
              <span className="text-label-md text-on-surface-variant">
                Click a ride or map pin to inspect pickup
              </span>
              <span className="text-label-sm text-primary tabular-nums">NH-48 Corridor</span>
            </div>

            {filteredRides.length === 0 ? (
              <div className="bg-surface-card rounded-lg p-gutter-xl border border-outline-variant/50 shadow-card text-center flex flex-col items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-primary text-headline-lg" aria-hidden="true">
                  location_off
                </span>
                <p className="text-body-md text-secondary font-semibold">
                  No rides found for these quick filters
                </p>
                <p className="text-body-sm text-on-surface-variant">
                  Clear quick filters or switch to List view to see more options.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setVerifiedOnly(false);
                    setUnder700(false);
                  }}
                  className="mt-gutter-xs inline-flex items-center justify-center min-h-[40px] px-gutter-lg rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-secondary transition-colors duration-state-change"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              filteredRides.map((ride) => {
                const isSelected = ride.id === activeRideId;
                return (
                  <article
                    key={ride.id}
                    onClick={() => setSelectedRideId(ride.id)}
                    className={`bg-surface-card rounded-lg p-gutter-md shadow-card cursor-pointer transition-colors duration-state-change ${
                      isSelected
                        ? 'border-2 border-primary'
                        : 'border border-outline-variant/60 hover:border-primary/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-gutter-md">
                      <div className="flex flex-col gap-gutter-xs min-w-0">
                        <div className="flex items-center gap-gutter-sm">
                          <span className="font-headline text-title-lg text-secondary tabular-nums">
                            {ride.departureTime}
                          </span>
                          <span className="material-symbols-outlined text-outline text-title-sm" aria-hidden="true">
                            arrow_forward
                          </span>
                          <span className="font-headline text-title-lg text-secondary tabular-nums">
                            {ride.arrivalTime}
                          </span>
                        </div>
                        <p className="text-body-sm text-on-surface-variant truncate">
                          {ride.pickupPoint} → {ride.dropoffPoint}
                        </p>
                        <p className="text-label-sm text-outline truncate">{ride.via}</p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-headline text-headline-sm text-secondary tabular-nums">
                          {formatINR(ride.pricePerSeat)}
                        </p>
                        <p className="text-label-sm text-primary tabular-nums">
                          {ride.seatsLeft} {ride.seatsLeft === 1 ? 'seat' : 'seats'} left
                        </p>
                      </div>
                    </div>

                    <div className="mt-gutter-md pt-gutter-sm border-t border-outline-variant/40 flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <img
                          src={ride.driver.avatar || '/images/driver_aarav.jpg'}
                          alt={ride.driver.name}
                          className="w-9 h-9 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="text-title-sm text-secondary font-semibold truncate">
                              {ride.driver.name}
                            </span>
                            {ride.driver.verified && (
                              <span
                                className="material-symbols-outlined text-primary text-title-sm icon-filled shrink-0"
                                aria-hidden="true"
                              >
                                verified
                              </span>
                            )}
                          </div>
                          <span className="text-label-sm text-on-surface-variant tabular-nums block truncate">
                            {ride.driver.rating.toFixed(1)} ★ · {ride.vehicle.model}
                          </span>
                        </div>
                      </div>

                      <Link
                        href={`/rides/${encodeURIComponent(ride.id)}`}
                        onClick={(e) => e.stopPropagation()}
                        className={`inline-flex items-center justify-center min-h-[36px] px-gutter-md rounded-md font-label text-label-md shrink-0 transition-colors duration-state-change ${
                          isSelected
                            ? 'bg-primary text-on-primary hover:bg-secondary'
                            : 'bg-surface-card text-secondary border border-outline-variant hover:bg-surface-container-low'
                        }`}
                      >
                        View ride
                      </Link>
                    </div>
                  </article>
                );
              })
            )}
          </section>

          {/* Right Column: Sticky Google Maps View */}
          <section className="lg:col-span-7 lg:sticky lg:top-20" aria-label="Interactive route map">
            <GoogleRouteMap
              rides={filteredRides}
              selectedRideId={activeRideId}
              onSelectRide={setSelectedRideId}
              originCity={fromParam}
              destinationCity={toParam}
              onRefreshArea={() => showToast(`Refreshed ${filteredRides.length} rides along ${fromParam} → ${toParam}.`)}
            />
          </section>
        </div>
      </main>
    </div>
  );
}

export default function RideSearchMapPage() {
  return (
    <Suspense fallback={<div className="flex-1 p-8 text-center text-body-md text-outline">Loading map view...</div>}>
      <RideSearchMapContent />
    </Suspense>
  );
}
