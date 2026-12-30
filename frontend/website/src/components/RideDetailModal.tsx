'use client';

import type { Booking, PaymentMethod } from '@sahyatra/types';
import { formatDateLabel, formatINR } from '@sahyatra/utils';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useSahyatra } from './SahyatraProvider';

export function RideDetailModal() {
  const { rides, selectedRideId, closeRideModal, bookRide, user, showToast } = useSahyatra();
  const router = useRouter();
  const ride = rides.find((r) => r.id === selectedRideId) || null;

  const [seats, setSeats] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setSeats(1);
    setPaymentMethod('UPI');
    setConfirmed(null);
    setSubmitting(false);
  }, [selectedRideId]);

  useEffect(() => {
    if (!ride) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRideModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ride, closeRideModal]);

  if (!ride) return null;

  const total = ride.pricePerSeat * seats;

  const handleConfirm = async () => {
    if (!user) {
      const target = `/rides/${ride.id}`;
      closeRideModal();
      showToast('Please log in to book a ride.');
      router.push(`/login?next=${encodeURIComponent(target)}`);
      return;
    }
    setSubmitting(true);
    try {
      const booking = await bookRide(ride.id, seats, paymentMethod);
      if (booking) setConfirmed(booking);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/60 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ride-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeRideModal();
      }}
    >
      <div className="bg-surface-card rounded-xl shadow-elevated border border-outline-variant/50 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="shrink-0 bg-surface-card border-b border-outline-variant/40 px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
          <div>
            <h2 id="ride-modal-title" className="font-headline text-title-lg text-secondary">
              {confirmed ? 'Seat confirmed' : `${ride.origin} → ${ride.destination}`}
            </h2>
            <p className="text-body-sm text-on-surface-variant tabular-nums">
              {formatDateLabel(ride.date)} · {ride.departureTime} – {ride.arrivalTime} ({ride.duration})
            </p>
          </div>
          <button
            type="button"
            onClick={closeRideModal}
            aria-label="Close ride details"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center text-secondary hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-gutter-md">
          {confirmed ? (
            <div className="flex flex-col items-center text-center gap-gutter-md py-gutter-md">
              <div className="w-14 h-14 rounded-full bg-primary-container text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-md icon-filled" aria-hidden="true">
                  check_circle
                </span>
              </div>
              <div>
                <p className="text-body-md text-on-surface-variant">
                  Your booking with <strong className="text-secondary">{confirmed.driverName}</strong> is confirmed.
                </p>
                <div className="mt-gutter-sm inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-md bg-surface-container-low border border-outline-variant/50">
                  <span className="text-label-sm text-outline">Booking ID</span>
                  <span className="font-mono text-mono-md text-secondary">{confirmed.bookingId}</span>
                </div>
              </div>

              <div className="w-full bg-surface rounded-lg p-gutter-md border border-outline-variant/40 text-left flex flex-col gap-2 text-body-sm">
                <div className="flex justify-between">
                  <span className="text-outline">Pickup</span>
                  <span className="text-secondary font-medium">{confirmed.pickupPoint}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-outline">Drop-off</span>
                  <span className="text-secondary font-medium">{confirmed.dropoffPoint}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-outline">Seats &amp; payment</span>
                  <span className="text-secondary font-medium tabular-nums">
                    {confirmed.seats} {confirmed.seats === 1 ? 'seat' : 'seats'} · {confirmed.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-outline-variant/40">
                  <span className="text-secondary font-semibold">Total paid</span>
                  <span className="text-primary font-headline text-title-md tabular-nums">
                    {formatINR(confirmed.totalPrice)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={closeRideModal}
                className="w-full min-h-[44px] bg-primary text-on-primary rounded-md font-label text-label-lg hover:bg-secondary transition-colors duration-state-change"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              <div className="bg-surface rounded-lg p-gutter-md border border-outline-variant/40 flex flex-col gap-gutter-sm">
                <div className="flex items-start gap-gutter-md">
                  <span className="font-headline text-title-md text-secondary tabular-nums w-20 shrink-0">
                    {ride.departureTime}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-title-sm text-secondary font-semibold">{ride.origin}</span>
                    <span className="text-body-sm text-on-surface-variant">{ride.pickupPoint}</span>
                  </div>
                </div>
                <div className="pl-24 text-label-sm text-primary">{ride.via}</div>
                <div className="flex items-start gap-gutter-md">
                  <span className="font-headline text-title-md text-secondary tabular-nums w-20 shrink-0">
                    {ride.arrivalTime}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-title-sm text-secondary font-semibold">{ride.destination}</span>
                    <span className="text-body-sm text-on-surface-variant">{ride.dropoffPoint}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className="rounded-lg p-gutter-md border border-outline-variant/50 flex flex-col gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <img
                      src={ride.driver.avatar || '/images/driver_aarav.jpg'}
                      alt={ride.driver.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-title-sm text-secondary font-semibold">{ride.driver.name}</span>
                        {ride.driver.verified && (
                          <span className="material-symbols-outlined text-primary text-title-md icon-filled" aria-label="Verified">
                            verified
                          </span>
                        )}
                      </div>
                      <p className="text-label-sm text-on-surface-variant tabular-nums">
                        {ride.driver.rating.toFixed(1)} ★ ({ride.driver.reviewCount} reviews) · {ride.driver.tripsCompleted} trips
                      </p>
                    </div>
                  </div>
                  <p className="text-body-sm text-on-surface-variant">{ride.driver.bio}</p>
                </div>

                <div className="rounded-lg p-gutter-md border border-outline-variant/50 flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-label-md text-secondary font-semibold">Vehicle</span>
                    <span className="font-mono text-label-sm px-2 py-0.5 rounded bg-surface-container-low text-secondary">
                      {ride.vehicle.registration}
                    </span>
                  </div>
                  <p className="text-body-sm text-on-surface">
                    {ride.vehicle.model} · {ride.vehicle.color}
                    {ride.vehicle.ac ? ' · AC' : ''}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {ride.preferences.map((pref) => (
                      <span
                        key={pref}
                        className="px-2 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant text-label-sm"
                      >
                        {pref}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="border-t border-outline-variant/40 pt-gutter-md flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                  <div>
                    <span className="text-label-lg text-secondary block">Select seats</span>
                    <span className="text-label-sm text-outline tabular-nums">
                      {ride.seatsLeft} {ride.seatsLeft === 1 ? 'seat' : 'seats'} remaining · {formatINR(ride.pricePerSeat)} each
                    </span>
                  </div>
                  <div className="flex items-center gap-gutter-xs">
                    {Array.from({ length: Math.min(4, ride.seatsLeft) }).map((_, i) => {
                      const val = i + 1;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setSeats(val)}
                          className={`w-10 h-10 rounded-md font-label text-label-md tabular-nums transition-colors duration-state-change ${
                            seats === val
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

                <div>
                  <span className="text-label-md text-secondary block mb-gutter-xs">Payment method</span>
                  <div className="grid grid-cols-3 gap-gutter-xs">
                    {(['UPI', 'Card', 'Net Banking'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`min-h-[40px] px-gutter-sm rounded-md border text-label-md transition-colors duration-state-change ${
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
              </div>
            </>
          )}
        </div>

        {!confirmed && (
          <div className="shrink-0 bg-surface-container-low border-t border-outline-variant/40 px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <span className="text-label-sm text-outline block">
                Total ({seats} {seats === 1 ? 'seat' : 'seats'})
              </span>
              <span className="font-headline text-headline-md text-primary tabular-nums">
                {formatINR(total)}
              </span>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirm}
              className="inline-flex items-center justify-center gap-gutter-sm min-h-[48px] px-gutter-xl bg-primary text-on-primary rounded-md font-label text-label-lg hover:bg-secondary transition-colors duration-state-change disabled:opacity-60"
            >
              <span>{submitting ? 'Confirming...' : 'Confirm and pay'}</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
