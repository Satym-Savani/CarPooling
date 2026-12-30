'use client';

import { formatDateLabel, formatINR } from '@sahyatra/utils';
import Link from 'next/link';
import { useState } from 'react';
import { useSahyatra } from '@/components/SahyatraProvider';

type TabKey = 'upcoming' | 'published' | 'past';

interface PendingRequest {
  id: string;
  rideId: string;
  route: string;
  pickup: string;
  dropoff: string;
  dateLabel: string;
  time: string;
  price: number;
  driverName: string;
  driverAvatar: string;
  driverRating: number;
  vehicle: string;
  expiresIn: string;
}

interface PastTrip {
  id: string;
  route: string;
  dateLabel: string;
  driverName: string;
  amount: number;
  paymentMethod: string;
  bookingId: string;
  reviewed?: boolean;
}

interface PassengerRequest {
  id: string;
  name: string;
  rating: number;
  seats: number;
  status: 'PENDING' | 'APPROVED' | 'DECLINED';
}

const INITIAL_PENDING: PendingRequest[] = [
  {
    id: 'req-demo-1',
    rideId: 'ride-5',
    route: 'Ahmedabad → Vadodara',
    pickup: 'Prahlad Nagar Garden',
    dropoff: 'Alkapuri',
    dateLabel: 'Wed, 30 Dec 2026',
    time: '08:30 AM',
    price: 220,
    driverName: 'Priya Mehta',
    driverAvatar: '/images/driver_priya.jpg',
    driverRating: 4.8,
    vehicle: 'Hyundai Creta SX',
    expiresIn: '3 hrs',
  },
];

const INITIAL_PAST: PastTrip[] = [
  {
    id: 'past-1',
    route: 'Rajkot → Ahmedabad',
    dateLabel: 'Sun, 14 Dec 2026',
    driverName: 'Rohan Desai',
    amount: 340,
    paymentMethod: 'UPI',
    bookingId: 'CP-71408',
  },
  {
    id: 'past-2',
    route: 'Vadodara → Surat',
    dateLabel: 'Fri, 05 Dec 2026',
    driverName: 'Aarav Patel',
    amount: 260,
    paymentMethod: 'Card',
    bookingId: 'CP-68912',
    reviewed: true,
  },
];

const INITIAL_PASSENGERS: PassengerRequest[] = [
  { id: 'px-1', name: 'Nisha Shah', rating: 4.9, seats: 1, status: 'APPROVED' },
  { id: 'px-2', name: 'Karan Joshi', rating: 4.7, seats: 1, status: 'PENDING' },
];

export default function MyRidesPage() {
  const { bookings, openPublishModal, showToast } = useSahyatra();

  const [activeTab, setActiveTab] = useState<TabKey>('upcoming');
  const [cancelledBookingIds, setCancelledBookingIds] = useState<string[]>([]);
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>(INITIAL_PENDING);
  const [pastTrips, setPastTrips] = useState<PastTrip[]>(INITIAL_PAST);

  const [manageOpen, setManageOpen] = useState(false);
  const [passengers, setPassengers] = useState<PassengerRequest[]>(INITIAL_PASSENGERS);

  const [receiptTrip, setReceiptTrip] = useState<PastTrip | null>(null);
  const [reviewTrip, setReviewTrip] = useState<PastTrip | null>(null);
  const [reviewStars, setReviewStars] = useState(5);
  const [reviewNote, setReviewNote] = useState('');

  const liveConfirmed = bookings.filter((b) => !cancelledBookingIds.includes(b.bookingId));

  // If the user has no live bookings yet, display the Stitch sample confirmed booking so the tab is rich out of the box
  const showSampleConfirmed = bookings.length === 0 && !cancelledBookingIds.includes('CP-84920');
  const upcomingCount = liveConfirmed.length + (showSampleConfirmed ? 1 : 0) + pendingRequests.length;
  const publishedCount = 1;
  const pastCount = pastTrips.length;

  const handleCancelRequest = (id: string) => {
    setPendingRequests((prev) => prev.filter((r) => r.id !== id));
    showToast('Ride request cancelled.');
  };

  const handlePassengerDecision = (id: string, decision: 'APPROVED' | 'DECLINED') => {
    setPassengers((prev) => prev.map((p) => (p.id === id ? { ...p, status: decision } : p)));
    showToast(decision === 'APPROVED' ? 'Passenger request approved.' : 'Passenger request declined.');
  };

  const handleSubmitReview = () => {
    if (!reviewTrip) return;
    setPastTrips((prev) =>
      prev.map((t) => (t.id === reviewTrip.id ? { ...t, reviewed: true } : t)),
    );
    showToast(`Thanks! Submitted ${reviewStars}-star review for ${reviewTrip.driverName}.`);
    setReviewTrip(null);
    setReviewNote('');
    setReviewStars(5);
  };

  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-page-margin-mobile md:px-page-margin py-section-sm flex flex-col gap-gutter-xl">
      {/* Page Header & Segmented Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-secondary">
            My rides
          </h1>
          <p className="text-body-sm md:text-body-md text-on-surface-variant mt-gutter-xs">
            Track your booked seats, manage driver requests, and view receipts.
          </p>
        </div>

        <div
          className="inline-flex items-center bg-surface-container-low p-1 rounded-md border border-outline-variant/50 self-start shrink-0 overflow-x-auto max-w-full"
          role="tablist"
          aria-label="Ride categories"
        >
          {(
            [
              { id: 'upcoming', label: `Upcoming (${upcomingCount})` },
              { id: 'published', label: `Published (${publishedCount})` },
              { id: 'past', label: `Past trips (${pastCount})` },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 whitespace-nowrap px-gutter-md py-2 rounded-sm text-label-md tabular-nums transition-colors duration-state-change ${
                  active
                    ? 'bg-surface-card text-secondary shadow-sm font-semibold'
                    : 'text-on-surface-variant hover:text-secondary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Upcoming Bookings Panel */}
      {activeTab === 'upcoming' && (
        <section className="flex flex-col gap-gutter-md" aria-label="Upcoming bookings">
          {/* Live bookings created in this session */}
          {liveConfirmed.map((b) => (
            <article
              key={b.bookingId}
              className="bg-surface-card rounded-lg p-gutter-lg border border-outline-variant/60 shadow-card flex flex-col gap-gutter-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-sm">
                    <span className="material-symbols-outlined text-title-sm icon-filled" aria-hidden="true">
                      check_circle
                    </span>
                    <span>Confirmed</span>
                  </span>
                  <span className="text-label-md text-on-surface-variant tabular-nums">
                    {formatDateLabel(b.date)} · {b.departureTime}
                  </span>
                </div>
                <span className="font-headline text-title-lg text-secondary tabular-nums">
                  {formatINR(b.totalPrice)} paid via {b.paymentMethod}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-center">
                <div className="md:col-span-7 flex flex-col gap-gutter-xs">
                  <h2 className="font-headline text-title-lg text-secondary">
                    {b.origin} → {b.destination}
                  </h2>
                  <p className="text-body-sm text-on-surface-variant">
                    Pickup: {b.pickupPoint} · Drop-off: {b.dropoffPoint}
                  </p>
                  <p className="text-label-sm text-outline tabular-nums">
                    {b.seats} {b.seats === 1 ? 'seat' : 'seats'} booked · Booking ID #{b.bookingId}
                  </p>
                </div>

                <div className="md:col-span-5 flex items-center gap-gutter-sm md:justify-end">
                  <img
                    src="/images/driver_aarav.jpg"
                    alt={b.driverName}
                    className="w-11 h-11 rounded-full object-cover shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="text-title-sm text-secondary font-semibold">{b.driverName}</span>
                      <span className="material-symbols-outlined text-primary text-title-sm icon-filled" aria-hidden="true">
                        verified
                      </span>
                    </div>
                    <span className="text-label-sm text-on-surface-variant tabular-nums">
                      Verified CarPooling driver
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-gutter-md border-t border-outline-variant/40 flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="text-label-sm text-on-surface-variant">
                  Free cancellation up to 24 hours before departure
                </span>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setCancelledBookingIds((prev) => [...prev, b.bookingId]);
                      showToast(`Booking #${b.bookingId} cancelled.`);
                    }}
                    className="inline-flex items-center justify-center min-h-[40px] px-gutter-md bg-surface-card text-secondary border border-outline-variant rounded-md font-label text-label-md hover:bg-surface-container-low"
                  >
                    Cancel booking
                  </button>
                  <Link
                    href={`/rides/${encodeURIComponent(b.rideId)}`}
                    className="inline-flex items-center justify-center min-h-[40px] px-gutter-md bg-primary text-on-primary rounded-md font-label text-label-md hover:bg-secondary transition-colors duration-state-change"
                  >
                    View ride details
                  </Link>
                </div>
              </div>
            </article>
          ))}

          {/* Sample confirmed ride matching Stitch screen */}
          {showSampleConfirmed && (
            <article className="bg-surface-card rounded-lg p-gutter-lg border border-outline-variant/60 shadow-card flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-sm">
                    <span className="material-symbols-outlined text-title-sm icon-filled" aria-hidden="true">
                      check_circle
                    </span>
                    <span>Confirmed</span>
                  </span>
                  <span className="text-label-md text-on-surface-variant tabular-nums">
                    Mon, 28 Dec 2026 · 07:00 AM
                  </span>
                </div>
                <span className="font-headline text-title-lg text-secondary tabular-nums">
                  ₹650 paid via UPI
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-center">
                <div className="md:col-span-7 flex flex-col gap-gutter-xs">
                  <h2 className="font-headline text-title-lg text-secondary">Ahmedabad → Mumbai</h2>
                  <p className="text-body-sm text-on-surface-variant">
                    Pickup: SG Highway (Iskcon Cross Rd) · Drop-off: Borivali West
                  </p>
                  <p className="text-label-sm text-outline tabular-nums">
                    1 seat booked · Booking ID #CP-84920
                  </p>
                </div>

                <div className="md:col-span-5 flex items-center gap-gutter-sm md:justify-end">
                  <img
                    src="/images/driver_aarav.jpg"
                    alt="Aarav Patel"
                    className="w-11 h-11 rounded-full object-cover shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="text-title-sm text-secondary font-semibold">Aarav Patel</span>
                      <span className="material-symbols-outlined text-primary text-title-sm icon-filled" aria-hidden="true">
                        verified
                      </span>
                    </div>
                    <span className="text-label-sm text-on-surface-variant tabular-nums">
                      4.9 ★ · Honda City ZX
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-gutter-md border-t border-outline-variant/40 flex flex-wrap items-center justify-between gap-gutter-sm">
                <span className="text-label-sm text-on-surface-variant">
                  Free cancellation until 27 Dec, 07:00 AM
                </span>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <Link
                    href="/rides/ride-1"
                    className="inline-flex items-center justify-center gap-gutter-xs min-h-[40px] px-gutter-md bg-surface-card text-secondary border border-outline-variant rounded-md font-label text-label-md hover:bg-surface-container-low"
                  >
                    <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                      chat
                    </span>
                    <span>Message driver</span>
                  </Link>
                  <Link
                    href="/rides/ride-1"
                    className="inline-flex items-center justify-center min-h-[40px] px-gutter-md bg-primary text-on-primary rounded-md font-label text-label-md hover:bg-secondary transition-colors duration-state-change"
                  >
                    View ride details
                  </Link>
                </div>
              </div>
            </article>
          )}

          {/* Pending Requests */}
          {pendingRequests.map((req) => (
            <article
              key={req.id}
              className="bg-surface-card rounded-lg p-gutter-lg border border-outline-variant/60 shadow-card flex flex-col gap-gutter-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-full bg-surface-container-low text-secondary border border-outline-variant text-label-sm">
                    <span className="material-symbols-outlined text-title-sm text-primary" aria-hidden="true">
                      schedule
                    </span>
                    <span>Awaiting approval</span>
                  </span>
                  <span className="text-label-md text-on-surface-variant tabular-nums">
                    {req.dateLabel} · {req.time}
                  </span>
                </div>
                <span className="font-headline text-title-lg text-secondary tabular-nums">
                  {formatINR(req.price)}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-center">
                <div className="md:col-span-7 flex flex-col gap-gutter-xs">
                  <h2 className="font-headline text-title-lg text-secondary">{req.route}</h2>
                  <p className="text-body-sm text-on-surface-variant">
                    Pickup: {req.pickup} · Drop-off: {req.dropoff}
                  </p>
                  <p className="text-label-sm text-outline tabular-nums">
                    1 seat requested · Hold expires in {req.expiresIn}
                  </p>
                </div>

                <div className="md:col-span-5 flex items-center gap-gutter-sm md:justify-end">
                  <img
                    src={req.driverAvatar}
                    alt={req.driverName}
                    className="w-11 h-11 rounded-full object-cover shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="text-title-sm text-secondary font-semibold">{req.driverName}</span>
                      <span className="material-symbols-outlined text-primary text-title-sm icon-filled" aria-hidden="true">
                        verified
                      </span>
                    </div>
                    <span className="text-label-sm text-on-surface-variant tabular-nums">
                      {req.driverRating.toFixed(1)} ★ · {req.vehicle}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-gutter-md border-t border-outline-variant/40 flex flex-wrap items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => handleCancelRequest(req.id)}
                  className="inline-flex items-center justify-center min-h-[40px] px-gutter-md bg-surface-card text-secondary border border-outline-variant rounded-md font-label text-label-md hover:bg-surface-container-low"
                >
                  Cancel request
                </button>
                <Link
                  href={`/rides/${encodeURIComponent(req.rideId)}`}
                  className="inline-flex items-center justify-center min-h-[40px] px-gutter-md bg-secondary text-on-secondary rounded-md font-label text-label-md hover:bg-primary transition-colors duration-state-change"
                >
                  View details
                </Link>
              </div>
            </article>
          ))}

          {upcomingCount === 0 && (
            <div className="bg-surface-card rounded-lg p-gutter-xl border border-outline-variant/50 text-center flex flex-col items-center gap-gutter-md">
              <span className="material-symbols-outlined text-primary text-headline-lg" aria-hidden="true">
                confirmation_number
              </span>
              <p className="text-body-md text-on-surface-variant">You have no upcoming rides.</p>
              <Link
                href="/rides"
                className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg bg-primary text-on-primary rounded-md font-label text-label-lg hover:bg-secondary"
              >
                Find a ride
              </Link>
            </div>
          )}
        </section>
      )}

      {/* Published Rides Panel */}
      {activeTab === 'published' && (
        <section className="flex flex-col gap-gutter-md" aria-label="Published rides as driver">
          <article className="bg-surface-card rounded-lg p-gutter-lg border border-outline-variant/60 shadow-card flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-sm">
                  <span>Active listing</span>
                </span>
                <span className="text-label-md text-on-surface-variant tabular-nums">
                  Fri, 02 Jan 2027 · 06:30 AM
                </span>
              </div>
              <span className="font-headline text-title-lg text-secondary tabular-nums">
                ₹450 / seat
              </span>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-title-lg text-secondary">Ahmedabad → Surat</h2>
              <p className="text-body-sm text-on-surface-variant tabular-nums">
                {passengers.filter((p) => p.status === 'APPROVED').reduce((s, p) => s + p.seats, 0)} of 3 seats booked ·{' '}
                {passengers.filter((p) => p.status === 'PENDING').length} pending passenger request
              </p>
            </div>

            {manageOpen && (
              <div className="rounded-lg bg-surface border border-outline-variant/50 p-gutter-md flex flex-col gap-gutter-sm">
                <span className="text-label-md text-secondary font-semibold">Passenger requests</span>
                {passengers.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-gutter-sm p-gutter-sm rounded-md bg-surface-card border border-outline-variant/40"
                  >
                    <div>
                      <span className="text-title-sm text-secondary font-semibold">{p.name}</span>
                      <span className="block text-label-sm text-on-surface-variant tabular-nums">
                        {p.rating.toFixed(1)} ★ · {p.seats} {p.seats === 1 ? 'seat' : 'seats'}
                      </span>
                    </div>
                    {p.status === 'PENDING' ? (
                      <div className="flex items-center gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() => handlePassengerDecision(p.id, 'DECLINED')}
                          className="min-h-[34px] px-gutter-md rounded-md border border-outline-variant text-secondary text-label-sm hover:bg-surface-container-low"
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePassengerDecision(p.id, 'APPROVED')}
                          className="min-h-[34px] px-gutter-md rounded-md bg-primary text-on-primary text-label-sm hover:bg-secondary"
                        >
                          Approve
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`px-gutter-sm py-0.5 rounded-full text-label-sm ${
                          p.status === 'APPROVED'
                            ? 'bg-primary-container text-on-primary-container'
                            : 'bg-error-container text-on-error-container'
                        }`}
                      >
                        {p.status === 'APPROVED' ? 'Approved' : 'Declined'}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="pt-gutter-md border-t border-outline-variant/40 flex flex-wrap items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={openPublishModal}
                className="inline-flex items-center justify-center min-h-[40px] px-gutter-md bg-surface-card text-secondary border border-outline-variant rounded-md font-label text-label-md hover:bg-surface-container-low"
              >
                Edit ride
              </button>
              <button
                type="button"
                onClick={() => setManageOpen((prev) => !prev)}
                className="inline-flex items-center justify-center min-h-[40px] px-gutter-md bg-primary text-on-primary rounded-md font-label text-label-md hover:bg-secondary transition-colors duration-state-change"
              >
                {manageOpen ? 'Hide passengers' : 'Manage passengers'}
              </button>
            </div>
          </article>
        </section>
      )}

      {/* Past Trips Panel */}
      {activeTab === 'past' && (
        <section className="flex flex-col gap-gutter-md" aria-label="Past completed trips">
          {pastTrips.map((trip) => (
            <article
              key={trip.id}
              className="bg-surface-card rounded-lg p-gutter-lg border border-outline-variant/60 shadow-card flex flex-wrap items-center justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-xs">
                <span className="text-label-sm text-outline tabular-nums">
                  Completed · {trip.dateLabel}
                </span>
                <h2 className="font-headline text-title-lg text-secondary">{trip.route}</h2>
                <p className="text-body-sm text-on-surface-variant tabular-nums">
                  Driver: {trip.driverName} · {formatINR(trip.amount)} paid via {trip.paymentMethod}
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setReceiptTrip(trip)}
                  className="inline-flex items-center justify-center min-h-[40px] px-gutter-md bg-surface-card text-secondary border border-outline-variant rounded-md font-label text-label-md hover:bg-surface-container-low"
                >
                  View receipt
                </button>
                {trip.reviewed ? (
                  <span className="inline-flex items-center gap-1 min-h-[40px] px-gutter-md rounded-md bg-surface-container-low text-primary text-label-md">
                    <span className="material-symbols-outlined text-title-sm icon-filled" aria-hidden="true">
                      star
                    </span>
                    <span>Reviewed</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setReviewTrip(trip)}
                    className="inline-flex items-center justify-center min-h-[40px] px-gutter-md bg-primary text-on-primary rounded-md font-label text-label-md hover:bg-secondary transition-colors duration-state-change"
                  >
                    Leave review
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Receipt Modal */}
      {receiptTrip && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/60 p-gutter-md"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReceiptTrip(null);
          }}
        >
          <div className="bg-surface-card rounded-xl shadow-elevated border border-outline-variant/50 w-full max-w-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-outline-variant/40 pb-gutter-sm">
              <h2 className="font-headline text-title-lg text-secondary">Payment receipt</h2>
              <button
                type="button"
                onClick={() => setReceiptTrip(null)}
                aria-label="Close receipt"
                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-secondary hover:bg-surface-container-low"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="flex flex-col gap-2 text-body-sm">
              <div className="flex justify-between">
                <span className="text-outline">Booking ID</span>
                <span className="font-mono text-secondary font-semibold">#{receiptTrip.bookingId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-outline">Route</span>
                <span className="text-secondary font-medium">{receiptTrip.route}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-outline">Date</span>
                <span className="text-secondary tabular-nums">{receiptTrip.dateLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-outline">Driver</span>
                <span className="text-secondary">{receiptTrip.driverName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-outline">Payment method</span>
                <span className="text-secondary">{receiptTrip.paymentMethod}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-outline-variant/40 items-baseline">
                <span className="text-secondary font-semibold">Total paid</span>
                <span className="font-headline text-headline-sm text-primary tabular-nums">
                  {formatINR(receiptTrip.amount)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReceiptTrip(null)}
              className="w-full min-h-[44px] bg-primary text-on-primary rounded-md font-label text-label-md hover:bg-secondary"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Leave Review Modal */}
      {reviewTrip && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/60 p-gutter-md"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReviewTrip(null);
          }}
        >
          <div className="bg-surface-card rounded-xl shadow-elevated border border-outline-variant/50 w-full max-w-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-outline-variant/40 pb-gutter-sm">
              <h2 className="font-headline text-title-lg text-secondary">Rate {reviewTrip.driverName}</h2>
              <button
                type="button"
                onClick={() => setReviewTrip(null)}
                aria-label="Close review modal"
                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-secondary hover:bg-surface-container-low"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="flex items-center justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewStars(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-1"
                >
                  <span
                    className={`material-symbols-outlined text-headline-lg ${
                      star <= reviewStars ? 'text-primary icon-filled' : 'text-outline-variant'
                    }`}
                    aria-hidden="true"
                  >
                    star
                  </span>
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
              placeholder={`How was your ${reviewTrip.route} ride with ${reviewTrip.driverName}?`}
              className="w-full p-gutter-sm bg-surface border border-outline-variant rounded-md text-body-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <button
              type="button"
              onClick={handleSubmitReview}
              className="w-full min-h-[44px] bg-primary text-on-primary rounded-md font-label text-label-md hover:bg-secondary"
            >
              Submit review
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
