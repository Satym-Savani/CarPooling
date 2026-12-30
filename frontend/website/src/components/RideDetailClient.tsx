'use client';

import type { Booking, PaymentMethod, Ride } from '@sahyatra/types';
import { formatDateLabel, formatINR } from '@sahyatra/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState, type FormEvent } from 'react';
import { GoogleRouteMap } from './GoogleRouteMap';
import { useSahyatra } from './SahyatraProvider';

interface RideDetailClientProps {
  initialRide: Ride | null;
  rideId: string;
}

const PREF_ICON_MAP: Record<string, string> = {
  'No smoking': 'smoke_free',
  'Air conditioned': 'ac_unit',
  'Max 2 in back seat': 'event_seat',
  'UPI accepted': 'payments',
  'Female-friendly': 'shield_person',
  'Short tea break': 'local_cafe',
  'Quick tea stop': 'local_cafe',
  'USB charging': 'usb',
  'Spacious boot': 'luggage',
  'Light luggage only': 'backpack',
  'Punctual departure': 'schedule',
  'Instant book': 'bolt',
};

export function RideDetailClient({ initialRide, rideId }: RideDetailClientProps) {
  const { rides, bookRide, showToast, user } = useSahyatra();
  const router = useRouter();

  const ride = useMemo(
    () => rides.find((r) => r.id === rideId) || initialRide,
    [rides, rideId, initialRide],
  );

  const [seats, setSeats] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [pickupNote, setPickupNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);

  // Driver chat state (local demo)
  const [chatOpen, setChatOpen] = useState(false);
  const [chatDraft, setChatDraft] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'driver' | 'you'; text: string; time: string }>>([]);

  if (!ride) {
    return (
      <main className="flex-1 max-w-4xl mx-auto w-full px-page-margin-mobile md:px-page-margin py-section">
        <div className="bg-surface-card rounded-xl p-gutter-xl shadow-card border border-outline-variant/50 text-center flex flex-col items-center gap-gutter-md">
          <div className="w-14 h-14 rounded-full bg-surface-container-low text-secondary flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              directions_car
            </span>
          </div>
          <div>
            <h1 className="font-headline text-headline-sm text-secondary">Ride not found</h1>
            <p className="text-body-md text-on-surface-variant mt-1">
              This CarPooling ride may have departed or been removed.
            </p>
          </div>
          <Link
            href="/rides"
            className="inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-lg bg-primary text-on-primary rounded-md font-label text-label-lg hover:bg-secondary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Browse all rides</span>
          </Link>
        </div>
      </main>
    );
  }

  const isSoldOut = ride.seatsLeft <= 0;
  const maxSelectable = Math.min(4, ride.seatsLeft);
  const safeSeats = Math.min(seats, Math.max(1, maxSelectable));
  const seatSubtotal = ride.pricePerSeat * safeSeats;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Ride link copied to clipboard.');
    } catch {
      showToast('Share link ready in your browser address bar.');
    }
  };

  const handleBook = async () => {
    if (isSoldOut) return;
    if (!user) {
      showToast('Please log in to book a ride.');
      router.push(`/login?next=${encodeURIComponent(`/rides/${ride.id}`)}`);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const booking = await bookRide(ride.id, safeSeats, paymentMethod);
      if (booking) {
        setConfirmed(booking);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to confirm booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = chatDraft.trim();
    if (!trimmed) return;
    const nowLabel = 'Just now';
    setChatMessages((prev) => [
      ...prev,
      { sender: 'you', text: trimmed, time: nowLabel },
      {
        sender: 'driver',
        text: `Thanks${user?.name ? ` ${user.name.split(' ')[0]}` : ''}! I'll be at ${ride.pickupPoint} 10 minutes before ${ride.departureTime}.`,
        time: nowLabel,
      },
    ]);
    setChatDraft('');
  };

  const driverFirstName = ride.driver.name.split(' ')[0];

  return (
    <div className="flex-1 flex flex-col bg-surface">
      {/* Sub-header Breadcrumb Bar */}
      <section className="bg-surface-card border-b border-outline-variant/50">
        <div className="max-w-7xl mx-auto px-page-margin-mobile md:px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-sm text-body-sm">
            <Link
              href={`/rides?from=${encodeURIComponent(ride.origin)}&to=${encodeURIComponent(ride.destination)}`}
              className="inline-flex items-center gap-1 text-primary font-semibold hover:text-secondary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to rides</span>
            </Link>
            <span className="text-outline-variant" aria-hidden="true">
              /
            </span>
            <span className="text-on-surface-variant">
              {ride.origin} → {ride.destination}
            </span>
            <span className="hidden sm:inline text-outline-variant" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline text-on-surface-variant tabular-nums">
              {formatDateLabel(ride.date)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-gutter-xs min-h-[36px] px-gutter-md rounded-md bg-surface-container-low text-secondary text-label-md hover:bg-surface-container transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              share
            </span>
            <span>Share ride</span>
          </button>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-page-margin-mobile md:px-page-margin py-gutter-lg md:py-gutter-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg md:gap-gutter-xl items-start">
          {/* Left Column: Details */}
          <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
            {/* Route & Schedule Card */}
            <section className="bg-surface-card rounded-lg p-gutter-lg md:p-gutter-xl shadow-card border border-outline-variant/50 flex flex-col gap-gutter-lg">
              <div className="flex flex-wrap items-start justify-between gap-gutter-md">
                <div>
                  <div className="flex flex-wrap items-center gap-gutter-xs mb-gutter-xs">
                    <span className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-sm">
                      <span className="material-symbols-outlined text-label-sm icon-filled" aria-hidden="true">
                        verified
                      </span>
                      <span>CarPooling Verified Ride</span>
                    </span>
                    {ride.instantBook && (
                      <span className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-full bg-surface-container-low text-secondary text-label-sm">
                        <span className="material-symbols-outlined text-label-sm text-primary" aria-hidden="true">
                          bolt
                        </span>
                        <span>Instant book</span>
                      </span>
                    )}
                  </div>
                  <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-secondary">
                    {ride.origin} → {ride.destination}
                  </h1>
                  <p className="text-body-sm md:text-body-md text-on-surface-variant mt-1 tabular-nums">
                    {formatDateLabel(ride.date)} · Total duration {ride.duration}
                  </p>
                </div>

                <div
                  className={`px-gutter-sm py-1 rounded-md text-label-md tabular-nums ${
                    isSoldOut
                      ? 'bg-error-container text-on-error-container'
                      : 'bg-surface-container-low text-primary'
                  }`}
                >
                  {isSoldOut
                    ? 'Sold out'
                    : `${ride.seatsLeft} of ${ride.seatsTotal} ${ride.seatsLeft === 1 ? 'seat' : 'seats'} left`}
                </div>
              </div>

              {/* Vertical Route Timeline */}
              <div className="bg-surface rounded-lg p-gutter-md md:p-gutter-lg border border-outline-variant/40">
                <div className="grid grid-cols-[84px_24px_1fr] gap-x-gutter-md">
                  {/* Pickup Row */}
                  <div className="text-right pt-0.5">
                    <span className="font-headline text-title-lg text-secondary tabular-nums block">
                      {ride.departureTime}
                    </span>
                    <span className="text-label-sm text-outline">Pickup</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="w-3.5 h-3.5 rounded-full bg-primary border-2 border-primary-container mt-1.5 shrink-0" />
                    <span className="w-0.5 flex-1 bg-outline-variant my-1 min-h-[44px]" />
                  </div>
                  <div className="pb-gutter-md">
                    <h2 className="font-title text-title-md text-secondary">{ride.origin}</h2>
                    <p className="text-body-sm text-on-surface-variant mt-0.5">{ride.pickupPoint}</p>
                    <p className="text-label-sm text-outline mt-1">
                      Arrive 10 minutes early for smooth boarding.
                    </p>
                  </div>

                  {/* Stops Row */}
                  <div className="text-right flex items-center justify-end">
                    <span className="text-label-sm text-outline tabular-nums">{ride.duration}</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="w-0.5 flex-1 bg-outline-variant min-h-[36px]" />
                  </div>
                  <div className="py-gutter-xs flex items-center">
                    <span className="inline-flex items-center gap-1.5 px-gutter-sm py-1 rounded-full bg-surface-card border border-outline-variant/50 text-label-sm text-primary">
                      <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                        route
                      </span>
                      <span>{ride.via}</span>
                    </span>
                  </div>

                  {/* Dropoff Row */}
                  <div className="text-right pt-0.5">
                    <span className="font-headline text-title-lg text-secondary tabular-nums block">
                      {ride.arrivalTime}
                    </span>
                    <span className="text-label-sm text-outline">Drop-off</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="w-0.5 h-2 bg-outline-variant" />
                    <span className="w-3.5 h-3.5 rounded-full bg-secondary border-2 border-secondary-container shrink-0" />
                  </div>
                  <div>
                    <h2 className="font-title text-title-md text-secondary">{ride.destination}</h2>
                    <p className="text-body-sm text-on-surface-variant mt-0.5">{ride.dropoffPoint}</p>
                  </div>
                </div>
              </div>

              {/* Embedded Google Route Map */}
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="text-label-md text-secondary flex items-center gap-gutter-xs">
                    <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                      map
                    </span>
                    <span>Route map · {ride.via}</span>
                  </span>
                  <Link
                    href={`/rides/map?from=${encodeURIComponent(ride.origin)}&to=${encodeURIComponent(ride.destination)}`}
                    className="text-label-sm text-primary font-semibold hover:underline"
                  >
                    Open full map →
                  </Link>
                </div>
                <GoogleRouteMap
                  rides={[ride]}
                  selectedRideId={ride.id}
                  onSelectRide={() => {}}
                  originCity={ride.origin}
                  destinationCity={ride.destination}
                  compact
                />
              </div>
            </section>

            {/* Driver Profile Card */}
            <section className="bg-surface-card rounded-lg p-gutter-lg shadow-card border border-outline-variant/50 flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-start justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-md">
                  <img
                    src={ride.driver.avatar || '/images/driver_aarav.jpg'}
                    alt={ride.driver.name}
                    className="w-16 h-16 rounded-full object-cover border border-outline-variant/50 shrink-0"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-gutter-xs">
                      <h2 className="font-headline text-title-lg text-secondary">{ride.driver.name}</h2>
                      {ride.driver.verified && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container text-label-sm">
                          <span className="material-symbols-outlined text-label-sm icon-filled" aria-hidden="true">
                            verified
                          </span>
                          <span>Verified</span>
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-gutter-sm text-body-sm text-on-surface-variant mt-1 tabular-nums">
                      <span className="inline-flex items-center gap-0.5 text-primary font-semibold">
                        <span className="material-symbols-outlined text-label-md icon-filled" aria-hidden="true">
                          star
                        </span>
                        {ride.driver.rating.toFixed(1)}
                      </span>
                      <span>({ride.driver.reviewCount} reviews)</span>
                      <span aria-hidden="true">·</span>
                      <span>{ride.driver.tripsCompleted} rides completed</span>
                      <span aria-hidden="true">·</span>
                      <span>Joined {ride.driver.joinedYear}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setChatOpen((prev) => !prev)}
                  className="inline-flex items-center gap-gutter-xs min-h-[40px] px-gutter-md rounded-md border border-outline-variant bg-surface-card text-secondary font-label text-label-md hover:bg-surface-container-low transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                    forum
                  </span>
                  <span>{chatOpen ? 'Close chat' : `Message ${driverFirstName}`}</span>
                </button>
              </div>

              {ride.driver.bio && (
                <p className="text-body-md text-on-surface-variant text-pretty">{ride.driver.bio}</p>
              )}

              {/* Verification Checklist */}
              <div className="pt-gutter-sm border-t border-outline-variant/40 flex flex-wrap gap-gutter-md text-body-sm text-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`material-symbols-outlined text-title-md icon-filled ${
                      ride.driver.verified ? 'text-primary' : 'text-outline'
                    }`}
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>+91 Mobile verified</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`material-symbols-outlined text-title-md icon-filled ${
                      ride.driver.aadhaarVerified ? 'text-primary' : 'text-outline'
                    }`}
                    aria-hidden="true"
                  >
                    {ride.driver.aadhaarVerified ? 'check_circle' : 'pending'}
                  </span>
                  <span>Aadhaar {ride.driver.aadhaarVerified ? 'verified' : 'pending'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`material-symbols-outlined text-title-md icon-filled ${
                      ride.driver.dlVerified ? 'text-primary' : 'text-outline'
                    }`}
                    aria-hidden="true"
                  >
                    {ride.driver.dlVerified ? 'check_circle' : 'pending'}
                  </span>
                  <span>Driving licence {ride.driver.dlVerified ? 'verified' : 'pending'}</span>
                </span>
              </div>

              {/* Inline In-App Chat Drawer */}
              {chatOpen && (
                <div className="mt-gutter-xs rounded-lg border border-outline-variant/50 bg-surface p-gutter-md flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between text-label-sm text-outline">
                    <span>CarPooling in-app chat (phone number stays private)</span>
                  </div>
                  <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                    {chatMessages.length === 0 ? (
                      <p className="text-body-sm text-on-surface-variant italic">
                        Ask {driverFirstName} about pickup landmarks, luggage space, or highway stops.
                      </p>
                    ) : (
                      chatMessages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`max-w-[85%] rounded-md px-gutter-md py-2 text-body-sm ${
                            msg.sender === 'you'
                              ? 'self-end bg-primary text-on-primary'
                              : 'self-start bg-surface-card border border-outline-variant/50 text-on-surface'
                          }`}
                        >
                          <p>{msg.text}</p>
                          <span className={`block text-[11px] mt-0.5 ${msg.sender === 'you' ? 'text-on-primary/75' : 'text-outline'}`}>
                            {msg.sender === 'you' ? 'You' : driverFirstName} · {msg.time}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                  <form onSubmit={handleSendMessage} className="flex gap-gutter-xs pt-1">
                    <input
                      type="text"
                      value={chatDraft}
                      onChange={(e) => setChatDraft(e.target.value)}
                      placeholder={`Write a message to ${driverFirstName}...`}
                      className="flex-1 min-h-[40px] px-gutter-sm bg-surface-card border border-outline-variant rounded-md text-body-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                    <button
                      type="submit"
                      className="min-h-[40px] px-gutter-md rounded-md bg-secondary text-on-secondary font-label text-label-md hover:bg-primary transition-colors duration-state-change"
                    >
                      Send
                    </button>
                  </form>
                </div>
              )}
            </section>

            {/* Vehicle & Ride Preferences */}
            <section className="bg-surface-card rounded-lg p-gutter-lg shadow-card border border-outline-variant/50 flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <h2 className="font-headline text-title-lg text-secondary">Vehicle &amp; comfort</h2>
                <span className="font-mono text-mono-md px-gutter-sm py-0.5 rounded bg-surface-container-low border border-outline-variant/50 text-secondary">
                  {ride.vehicle.registration}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                <div className="rounded-md bg-surface p-gutter-md border border-outline-variant/40">
                  <span className="text-label-sm text-outline block">Vehicle model</span>
                  <span className="font-title text-title-md text-secondary mt-0.5 block">
                    {ride.vehicle.model}
                  </span>
                </div>
                <div className="rounded-md bg-surface p-gutter-md border border-outline-variant/40">
                  <span className="text-label-sm text-outline block">Color &amp; climate</span>
                  <span className="font-title text-title-md text-secondary mt-0.5 block">
                    {ride.vehicle.color}
                    {ride.vehicle.ac ? ' · AC' : ''}
                  </span>
                </div>
                <div className="rounded-md bg-surface p-gutter-md border border-outline-variant/40">
                  <span className="text-label-sm text-outline block">Luggage limit</span>
                  <span className="font-title text-title-md text-secondary mt-0.5 block">
                    {ride.vehicle.luggage}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-gutter-sm pt-gutter-xs">
                {ride.preferences.map((pref) => (
                  <span
                    key={pref}
                    className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-full bg-surface-container-low text-secondary text-label-md"
                  >
                    <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                      {PREF_ICON_MAP[pref] || 'check'}
                    </span>
                    <span>{pref}</span>
                  </span>
                ))}
              </div>
            </section>

            {/* Safety & Cancellation Policy */}
            <section className="bg-surface-card rounded-lg p-gutter-lg shadow-card border border-outline-variant/50 grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
              <div className="flex items-start gap-gutter-sm">
                <div className="w-10 h-10 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    event_available
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-secondary">Free cancellation</h3>
                  <p className="text-body-sm text-on-surface-variant mt-1 text-pretty">
                    Cancel up to 24 hours before departure for a 100% refund back to your UPI or bank account.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-gutter-sm">
                <div className="w-10 h-10 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    share_location
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-secondary">Live tracking &amp; SOS</h3>
                  <p className="text-body-sm text-on-surface-variant mt-1 text-pretty">
                    Share your live CarPooling route with family on WhatsApp with 24/7 emergency assistance.
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Booking Summary Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-surface-card rounded-xl p-gutter-lg shadow-elevated border border-outline-variant/50 flex flex-col gap-gutter-md">
              {confirmed ? (
                <div className="flex flex-col items-center text-center gap-gutter-md py-gutter-xs">
                  <div className="w-14 h-14 rounded-full bg-primary-container text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-headline-md icon-filled" aria-hidden="true">
                      check_circle
                    </span>
                  </div>
                  <div>
                    <h2 className="font-headline text-title-lg text-secondary">Booking confirmed!</h2>
                    <p className="text-body-sm text-on-surface-variant mt-1">
                      You're riding with <strong className="text-secondary">{confirmed.driverName}</strong>.
                    </p>
                  </div>

                  <div className="w-full px-gutter-md py-gutter-sm rounded-md bg-surface-container-low border border-outline-variant/50 flex items-center justify-between">
                    <span className="text-label-sm text-outline">Booking ID</span>
                    <span className="font-mono text-mono-md text-secondary">{confirmed.bookingId}</span>
                  </div>

                  <div className="w-full bg-surface rounded-lg p-gutter-md border border-outline-variant/40 text-left flex flex-col gap-2 text-body-sm">
                    <div className="flex justify-between gap-2">
                      <span className="text-outline">Route</span>
                      <span className="text-secondary font-medium text-right">
                        {confirmed.origin} → {confirmed.destination}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-outline">Pickup</span>
                      <span className="text-secondary font-medium text-right">{confirmed.pickupPoint}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-outline">Seats</span>
                      <span className="text-secondary font-medium tabular-nums">
                        {confirmed.seats} {confirmed.seats === 1 ? 'seat' : 'seats'} · {confirmed.paymentMethod}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-outline-variant/40">
                      <span className="text-secondary font-semibold">Total paid</span>
                      <span className="font-headline text-title-md text-primary tabular-nums">
                        {formatINR(confirmed.totalPrice)}
                      </span>
                    </div>
                  </div>

                  <div className="w-full flex flex-col gap-gutter-xs">
                    <Link
                      href="/bookings"
                      className="w-full inline-flex items-center justify-center min-h-[44px] bg-primary text-on-primary rounded-md font-label text-label-lg hover:bg-secondary transition-colors duration-state-change"
                    >
                      View my bookings
                    </Link>
                    <Link
                      href="/rides"
                      className="w-full inline-flex items-center justify-center min-h-[40px] rounded-md border border-outline-variant text-secondary font-label text-label-md hover:bg-surface-container-low transition-colors duration-state-change"
                    >
                      Browse more rides
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-end justify-between pb-gutter-sm border-b border-outline-variant/40">
                    <div>
                      <span className="text-label-sm text-outline block">Price per seat</span>
                      <span className="font-headline text-headline-md text-primary tabular-nums">
                        {formatINR(ride.pricePerSeat)}
                      </span>
                    </div>
                    <span className="text-label-sm text-on-surface-variant tabular-nums">
                      {isSoldOut ? 'No seats left' : `${ride.seatsLeft} left`}
                    </span>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="px-gutter-md py-gutter-sm rounded-md bg-error-container text-on-error-container text-body-sm"
                    >
                      {error}
                    </div>
                  )}

                  {/* Seat Selector */}
                  <div>
                    <span className="text-label-md text-secondary block mb-gutter-xs">Select seats</span>
                    <div className="grid grid-cols-4 gap-gutter-xs">
                      {[1, 2, 3, 4].map((val) => {
                        const disabled = isSoldOut || val > ride.seatsLeft;
                        return (
                          <button
                            key={val}
                            type="button"
                            disabled={disabled}
                            onClick={() => setSeats(val)}
                            className={`min-h-[44px] rounded-md font-label text-label-md tabular-nums transition-colors duration-state-change ${
                              disabled
                                ? 'bg-surface-container-low text-outline/50 cursor-not-allowed'
                                : safeSeats === val
                                  ? 'bg-primary text-on-primary'
                                  : 'bg-surface-container-low text-secondary hover:bg-surface-container'
                            }`}
                          >
                            {val}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div>
                    <span className="text-label-md text-secondary block mb-gutter-xs">Payment method</span>
                    <div className="grid grid-cols-3 gap-gutter-xs">
                      {(['UPI', 'Card', 'Net Banking'] as const).map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`min-h-[40px] px-gutter-xs rounded-md border text-label-sm font-semibold transition-colors duration-state-change ${
                            paymentMethod === method
                              ? 'border-primary bg-primary-container text-on-primary-container'
                              : 'border-outline-variant bg-surface text-secondary hover:bg-surface-container-low'
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Optional Note */}
                  <label className="flex flex-col gap-1">
                    <span className="text-label-md text-secondary">Note for driver (optional)</span>
                    <input
                      type="text"
                      value={pickupNote}
                      onChange={(e) => setPickupNote(e.target.value)}
                      placeholder="e.g. Carrying 1 cabin trolley bag"
                      className="min-h-[40px] px-gutter-sm bg-surface border border-outline-variant rounded-md text-body-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </label>

                  {/* Fare Breakdown */}
                  <div className="bg-surface rounded-lg p-gutter-md border border-outline-variant/40 flex flex-col gap-2 text-body-sm">
                    <div className="flex justify-between tabular-nums">
                      <span className="text-on-surface-variant">
                        {formatINR(ride.pricePerSeat)} × {safeSeats} {safeSeats === 1 ? 'seat' : 'seats'}
                      </span>
                      <span className="text-secondary font-medium">{formatINR(seatSubtotal)}</span>
                    </div>
                    <div className="flex justify-between tabular-nums">
                      <span className="text-on-surface-variant">CarPooling service fee</span>
                      <span className="text-primary font-semibold">₹0</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-outline-variant/40 items-baseline">
                      <span className="text-secondary font-semibold">Total</span>
                      <span className="font-headline text-headline-sm text-primary tabular-nums">
                        {formatINR(seatSubtotal)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isSoldOut || submitting}
                    onClick={handleBook}
                    className={`w-full inline-flex items-center justify-center gap-gutter-sm min-h-[48px] px-gutter-lg rounded-md font-label text-label-lg transition-colors duration-state-change ${
                      isSoldOut
                        ? 'bg-surface-container text-outline cursor-not-allowed'
                        : 'bg-primary text-on-primary hover:bg-secondary disabled:opacity-60'
                    }`}
                  >
                    <span>
                      {isSoldOut ? 'Ride full' : submitting ? 'Confirming...' : 'Confirm and pay'}
                    </span>
                    {!isSoldOut && (
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        arrow_forward
                      </span>
                    )}
                  </button>

                  <p className="text-label-sm text-outline text-center flex items-center justify-center gap-1">
                    <span className="material-symbols-outlined text-label-md text-primary" aria-hidden="true">
                      lock
                    </span>
                    <span>Protected by CarPooling · Secure {paymentMethod} checkout</span>
                  </p>
                </>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
