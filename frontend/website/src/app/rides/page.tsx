'use client';

import type { DepartureBucket } from '@sahyatra/types';
import {
  GUJARAT_CITIES,
  formatDateLabel,
  formatINR,
  getDepartureBucket,
} from '@sahyatra/utils';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState, type FormEvent } from 'react';
import { RideCard } from '@/components/RideCard';
import { useSahyatra } from '@/components/SahyatraProvider';

type SortOption = 'earliest' | 'lowest' | 'highest';

function RidesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { rides, openRideModal, openPublishModal } = useSahyatra();

  const fromParam = searchParams.get('from') || '';
  const toParam = searchParams.get('to') || '';
  const dateParam = searchParams.get('date') || '2026-12-28';
  const seatsParam = Number(searchParams.get('seats') || '1');

  const [editingSearch, setEditingSearch] = useState(false);
  const [draftFrom, setDraftFrom] = useState(fromParam || 'Ahmedabad');
  const [draftTo, setDraftTo] = useState(toParam || 'Mumbai');
  const [draftDate, setDraftDate] = useState(dateParam);
  const [draftSeats, setDraftSeats] = useState(String(seatsParam));

  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [selectedBuckets, setSelectedBuckets] = useState<DepartureBucket[]>(['early', 'morning', 'afternoon']);
  const [maxPrice, setMaxPrice] = useState(1200);
  const [minSeats, setMinSeats] = useState(seatsParam || 1);
  const [minRating, setMinRating] = useState<number>(4.0);
  const [pickupFilter, setPickupFilter] = useState('all');
  const [dropoffFilter, setDropoffFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('earliest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const toggleBucket = (bucket: DepartureBucket) => {
    setSelectedBuckets((prev) =>
      prev.includes(bucket) ? prev.filter((b) => b !== bucket) : [...prev, bucket],
    );
  };

  const clearFilters = () => {
    setVerifiedOnly(false);
    setSelectedBuckets(['early', 'morning', 'afternoon', 'evening']);
    setMaxPrice(1200);
    setMinSeats(1);
    setMinRating(0);
    setPickupFilter('all');
    setDropoffFilter('all');
  };

  const routeRides = useMemo(() => {
    return rides.filter((r) => {
      const matchFrom = !fromParam || r.origin.toLowerCase().includes(fromParam.toLowerCase());
      const matchTo = !toParam || r.destination.toLowerCase().includes(toParam.toLowerCase());
      return matchFrom && matchTo;
    });
  }, [rides, fromParam, toParam]);

  const pickupOptions = useMemo(
    () => Array.from(new Set(routeRides.map((r) => r.pickupPoint))),
    [routeRides],
  );
  const dropoffOptions = useMemo(
    () => Array.from(new Set(routeRides.map((r) => r.dropoffPoint))),
    [routeRides],
  );

  const bucketCounts = useMemo(() => {
    const counts: Record<DepartureBucket, number> = {
      early: 0,
      morning: 0,
      afternoon: 0,
      evening: 0,
    };
    for (const r of routeRides) {
      counts[getDepartureBucket(r.departureMinutes)] += 1;
    }
    return counts;
  }, [routeRides]);

  const filteredRides = useMemo(() => {
    const list = routeRides.filter((r) => {
      if (verifiedOnly && !r.driver.verified) return false;
      if (selectedBuckets.length > 0 && !selectedBuckets.includes(getDepartureBucket(r.departureMinutes))) {
        return false;
      }
      if (r.pricePerSeat > maxPrice) return false;
      if (r.seatsLeft < minSeats) return false;
      if (r.driver.rating < minRating) return false;
      if (pickupFilter !== 'all' && r.pickupPoint !== pickupFilter) return false;
      if (dropoffFilter !== 'all' && r.dropoffPoint !== dropoffFilter) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'lowest') return a.pricePerSeat - b.pricePerSeat;
      if (sortBy === 'highest') return b.driver.rating - a.driver.rating;
      return a.departureMinutes - b.departureMinutes;
    });
  }, [routeRides, verifiedOnly, selectedBuckets, maxPrice, minSeats, minRating, pickupFilter, dropoffFilter, sortBy]);

  const handleModifySubmit = (e: FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    if (draftFrom.trim()) next.set('from', draftFrom.trim());
    if (draftTo.trim()) next.set('to', draftTo.trim());
    if (draftDate) next.set('date', draftDate);
    if (draftSeats) next.set('seats', draftSeats);
    setMinSeats(Number(draftSeats || '1'));
    setPickupFilter('all');
    setDropoffFilter('all');
    router.push(`/rides?${next.toString()}`);
    setEditingSearch(false);
  };

  const routeTitle =
    fromParam && toParam
      ? `${fromParam} → ${toParam}`
      : fromParam
        ? `Rides from ${fromParam}`
        : toParam
          ? `Rides to ${toParam}`
          : 'All Gujarat & Mumbai rides';

  return (
    <div className="flex-1 flex flex-col">
      <section className="bg-surface-card border-b border-outline-variant/50">
        <div className="max-w-7xl mx-auto px-page-margin-mobile md:px-page-margin py-gutter-md flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <h1 className="font-headline text-headline-sm text-secondary">{routeTitle}</h1>
                <span className="px-gutter-sm py-0.5 rounded-full bg-surface-container-low text-secondary text-label-sm tabular-nums">
                  {filteredRides.length} {filteredRides.length === 1 ? 'ride' : 'rides'} available
                </span>
              </div>
              <span className="text-body-sm text-on-surface-variant tabular-nums">
                {formatDateLabel(dateParam)} · {seatsParam} {seatsParam === 1 ? 'passenger' : 'passengers'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                className="lg:hidden inline-flex items-center gap-gutter-xs min-h-10 px-gutter-md bg-surface-container-low text-secondary rounded-md font-label text-label-md"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  tune
                </span>
                <span>Filters</span>
              </button>

              <label className="flex items-center gap-gutter-xs text-label-md text-secondary">
                <span className="hidden sm:inline">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="min-h-10 px-gutter-md bg-surface text-on-surface border border-outline-variant rounded-md text-body-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="earliest">Earliest departure</option>
                  <option value="lowest">Lowest price</option>
                  <option value="highest">Highest rating</option>
                </select>
              </label>

              <button
                type="button"
                onClick={() => {
                  setDraftFrom(fromParam);
                  setDraftTo(toParam);
                  setDraftDate(dateParam);
                  setDraftSeats(String(seatsParam));
                  setEditingSearch((prev) => !prev);
                }}
                className="inline-flex items-center gap-gutter-xs min-h-10 px-gutter-md bg-surface-container-low text-secondary rounded-md font-label text-label-md hover:bg-surface-container transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {editingSearch ? 'close' : 'edit'}
                </span>
                <span>{editingSearch ? 'Close' : 'Modify search'}</span>
              </button>

              <div
                className="inline-flex items-center bg-surface-container-low p-1 rounded-md border border-outline-variant/50"
                role="group"
                aria-label="View mode"
              >
                <span className="inline-flex items-center gap-1 px-gutter-md py-1 rounded-sm bg-surface-card text-secondary shadow-sm text-label-md">
                  <span className="material-symbols-outlined text-title-sm text-primary" aria-hidden="true">
                    view_list
                  </span>
                  <span>List</span>
                </span>
                <Link
                  href={`/rides/map?${new URLSearchParams({
                    ...(fromParam ? { from: fromParam } : {}),
                    ...(toParam ? { to: toParam } : {}),
                    date: dateParam,
                    seats: String(seatsParam),
                  }).toString()}`}
                  className="inline-flex items-center gap-1 px-gutter-md py-1 rounded-sm text-label-md text-on-surface-variant hover:text-secondary transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    map
                  </span>
                  <span>Map</span>
                </Link>
              </div>
            </div>
          </div>

          {editingSearch && (
            <form
              onSubmit={handleModifySubmit}
              className="grid grid-cols-12 gap-gutter-sm pt-gutter-sm border-t border-outline-variant/40 items-end"
            >
              <label className="col-span-6 md:col-span-3 flex flex-col gap-1">
                <span className="text-label-sm text-secondary">Leaving from</span>
                <input
                  type="text"
                  list="modify-cities"
                  value={draftFrom}
                  onChange={(e) => setDraftFrom(e.target.value)}
                  placeholder="Any city"
                  className="min-h-10 px-gutter-sm bg-surface border border-outline-variant rounded-md text-body-sm"
                />
              </label>
              <label className="col-span-6 md:col-span-3 flex flex-col gap-1">
                <span className="text-label-sm text-secondary">Going to</span>
                <input
                  type="text"
                  list="modify-cities"
                  value={draftTo}
                  onChange={(e) => setDraftTo(e.target.value)}
                  placeholder="Any city"
                  className="min-h-10 px-gutter-sm bg-surface border border-outline-variant rounded-md text-body-sm"
                />
              </label>
              <label className="col-span-6 md:col-span-2 flex flex-col gap-1">
                <span className="text-label-sm text-secondary">Date</span>
                <input
                  type="date"
                  value={draftDate}
                  onChange={(e) => setDraftDate(e.target.value)}
                  className="min-h-10 px-gutter-sm bg-surface border border-outline-variant rounded-md text-body-sm tabular-nums"
                />
              </label>
              <label className="col-span-6 md:col-span-2 flex flex-col gap-1">
                <span className="text-label-sm text-secondary">Seats</span>
                <select
                  value={draftSeats}
                  onChange={(e) => setDraftSeats(e.target.value)}
                  className="min-h-10 px-gutter-sm bg-surface border border-outline-variant rounded-md text-body-sm tabular-nums"
                >
                  <option value="1">1 seat</option>
                  <option value="2">2 seats</option>
                  <option value="3">3 seats</option>
                  <option value="4">4 seats</option>
                </select>
              </label>
              <div className="col-span-12 md:col-span-2">
                <button
                  type="submit"
                  className="w-full min-h-10 px-gutter-md bg-primary text-on-primary rounded-md font-label text-label-md hover:bg-secondary transition-colors duration-state-change"
                >
                  Update
                </button>
              </div>
              <datalist id="modify-cities">
                {GUJARAT_CITIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </form>
          )}
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto w-full px-page-margin-mobile md:px-page-margin py-gutter-lg md:py-gutter-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <aside
            className={`${
              mobileFiltersOpen ? 'flex' : 'hidden'
            } lg:flex lg:col-span-3 bg-surface-card rounded-lg p-gutter-lg shadow-card border border-outline-variant/50 flex-col gap-gutter-lg`}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-secondary">Filters</h2>
              <button type="button" onClick={clearFilters} className="text-label-md text-primary hover:underline">
                Clear all
              </button>
            </div>

            <label className="flex items-center justify-between py-gutter-sm border-y border-outline-variant/40 cursor-pointer">
              <span className="flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-primary text-title-md icon-filled" aria-hidden="true">
                  verified
                </span>
                <span className="text-label-md text-secondary">Verified drivers only</span>
              </span>
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="w-4 h-4 text-primary rounded border-outline-variant focus:ring-primary"
              />
            </label>

            <div className="flex flex-col gap-gutter-xs">
              <h3 className="text-label-lg text-secondary mb-1">Departure time</h3>
              {(
                [
                  { id: 'early', label: 'Early (05:00 – 09:00)' },
                  { id: 'morning', label: 'Morning (09:00 – 12:00)' },
                  { id: 'afternoon', label: 'Afternoon (12:00 – 17:00)' },
                ] as const
              ).map((slot) => (
                <label
                  key={slot.id}
                  className="flex items-center justify-between text-body-sm text-on-surface-variant cursor-pointer"
                >
                  <span className="flex items-center gap-gutter-sm">
                    <input
                      type="checkbox"
                      checked={selectedBuckets.includes(slot.id)}
                      onChange={() => toggleBucket(slot.id)}
                      className="rounded text-primary border-outline-variant focus:ring-primary"
                    />
                    <span>{slot.label}</span>
                  </span>
                  <span className="text-label-sm text-outline tabular-nums">{bucketCounts[slot.id]}</span>
                </label>
              ))}
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-label-lg text-secondary">Max price per seat</h3>
                <span className="text-label-md text-primary tabular-nums">{formatINR(maxPrice)}</span>
              </div>
              <input
                type="range"
                min={200}
                max={1200}
                step={20}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-label-sm text-outline tabular-nums">
                <span>₹200</span>
                <span>₹1,200</span>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <h3 className="text-label-lg text-secondary mb-1">Available seats</h3>
              <div className="flex gap-gutter-xs">
                {[1, 2, 3].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setMinSeats(count)}
                    className={`flex-1 py-1.5 rounded-md text-label-md tabular-nums transition-colors duration-state-change ${
                      minSeats === count
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-secondary hover:bg-surface-container'
                    }`}
                  >
                    {count}+
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <h3 className="text-label-lg text-secondary mb-1">Driver rating</h3>
              <label className="flex items-center gap-gutter-sm text-body-sm text-on-surface-variant cursor-pointer">
                <input
                  type="radio"
                  name="rating"
                  checked={minRating === 4.5}
                  onChange={() => setMinRating(4.5)}
                  className="text-primary border-outline-variant focus:ring-primary"
                />
                <span>4.5 ★ and above</span>
              </label>
              <label className="flex items-center gap-gutter-sm text-body-sm text-on-surface-variant cursor-pointer">
                <input
                  type="radio"
                  name="rating"
                  checked={minRating === 4.0}
                  onChange={() => setMinRating(4.0)}
                  className="text-primary border-outline-variant focus:ring-primary"
                />
                <span>4.0 ★ and above</span>
              </label>
              <label className="flex items-center gap-gutter-sm text-body-sm text-on-surface-variant cursor-pointer">
                <input
                  type="radio"
                  name="rating"
                  checked={minRating === 0}
                  onChange={() => setMinRating(0)}
                  className="text-primary border-outline-variant focus:ring-primary"
                />
                <span>Any rating</span>
              </label>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-md text-secondary">
                  Pickup{fromParam ? ` in ${fromParam}` : ' point'}
                </span>
                <select
                  value={pickupFilter}
                  onChange={(e) => setPickupFilter(e.target.value)}
                  className="w-full min-h-[40px] px-gutter-sm bg-surface text-on-surface border border-outline-variant rounded-md text-body-sm"
                >
                  <option value="all">All pickup points</option>
                  {pickupOptions.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="text-label-md text-secondary">
                  Drop-off{toParam ? ` in ${toParam}` : ' point'}
                </span>
                <select
                  value={dropoffFilter}
                  onChange={(e) => setDropoffFilter(e.target.value)}
                  className="w-full min-h-[40px] px-gutter-sm bg-surface text-on-surface border border-outline-variant rounded-md text-body-sm"
                >
                  <option value="all">All drop-off points</option>
                  {dropoffOptions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </aside>

          <section className="lg:col-span-9 flex flex-col gap-gutter-md">
            {filteredRides.length === 0 ? (
              <div className="bg-surface-card rounded-lg p-gutter-xl border border-outline-variant/50 shadow-card text-center flex flex-col items-center gap-gutter-md">
                <span className="material-symbols-outlined text-primary text-display-lg-mobile" aria-hidden="true">
                  directions_car
                </span>
                <div>
                  <h2 className="font-headline text-title-lg text-secondary">No rides match your filters</h2>
                  <p className="text-body-sm text-on-surface-variant mt-1">
                    Try widening your departure window, clearing filters, or viewing all routes.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="min-h-[40px] px-gutter-lg rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-secondary"
                  >
                    Clear filters
                  </button>
                  <Link
                    href="/rides"
                    onClick={clearFilters}
                    className="inline-flex items-center min-h-[40px] px-gutter-lg rounded-md bg-surface-container-low text-secondary font-label text-label-md hover:bg-surface-container"
                  >
                    Show all rides
                  </Link>
                  <button
                    type="button"
                    onClick={openPublishModal}
                    className="min-h-[40px] px-gutter-lg rounded-md border border-outline-variant text-secondary font-label text-label-md hover:bg-surface-container-low"
                  >
                    Offer this ride
                  </button>
                </div>
              </div>
            ) : (
              filteredRides.map((ride) => <RideCard key={ride.id} ride={ride} onViewRide={openRideModal} />)
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default function RidesPage() {
  return (
    <Suspense fallback={<div className="flex-1 p-8 text-center text-body-md text-outline">Loading rides...</div>}>
      <RidesContent />
    </Suspense>
  );
}
