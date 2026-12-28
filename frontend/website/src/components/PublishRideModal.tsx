'use client';

import { GUJARAT_CITIES, PICKUP_POINTS } from '@sahyatra/utils';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { useSahyatra } from './SahyatraProvider';

export function PublishRideModal() {
  const { publishModalOpen, closePublishModal, publishRide } = useSahyatra();
  const router = useRouter();

  const [origin, setOrigin] = useState('Ahmedabad');
  const [destination, setDestination] = useState('Vadodara');
  const [pickupPoint, setPickupPoint] = useState('CTM Express Highway');
  const [dropoffPoint, setDropoffPoint] = useState('Alkapuri Circle');
  const [date, setDate] = useState('2026-12-28');
  const [time24, setTime24] = useState('08:30');
  const [seats, setSeats] = useState(3);
  const [pricePerSeat, setPricePerSeat] = useState(250);
  const [carModel, setCarModel] = useState('Hyundai i20 Asta');
  const [registration, setRegistration] = useState('GJ-01-SY-2026');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const pts = PICKUP_POINTS[origin];
    if (pts && pts.length > 0 && !pts.includes(pickupPoint)) {
      setPickupPoint(pts[0]);
    }
  }, [origin, pickupPoint]);

  useEffect(() => {
    const pts = PICKUP_POINTS[destination];
    if (pts && pts.length > 0 && !pts.includes(dropoffPoint)) {
      setDropoffPoint(pts[0]);
    }
  }, [destination, dropoffPoint]);

  useEffect(() => {
    if (!publishModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePublishModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [publishModalOpen, closePublishModal]);

  if (!publishModalOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await publishRide({
        origin,
        destination,
        pickupPoint,
        dropoffPoint,
        date,
        time24,
        seats: Number(seats),
        pricePerSeat: Number(pricePerSeat),
        carModel,
        registration,
      });
      router.push(`/rides?from=${encodeURIComponent(origin)}&to=${encodeURIComponent(destination)}&date=${encodeURIComponent(date)}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-secondary/60 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closePublishModal();
      }}
    >
      <div className="bg-surface-card rounded-xl shadow-elevated border border-outline-variant/50 w-full max-w-xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-surface-card border-b border-outline-variant/40 px-gutter-lg py-gutter-md flex items-center justify-between">
          <div>
            <h2 id="publish-modal-title" className="font-headline text-title-lg text-secondary">
              Offer a ride
            </h2>
            <p className="text-body-sm text-on-surface-variant">
              Share your empty seats and cover fuel &amp; tolls.
            </p>
          </div>
          <button
            type="button"
            onClick={closePublishModal}
            aria-label="Close publish ride form"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center text-secondary hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-gutter-lg flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-secondary">Leaving from</span>
              <select
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="min-h-[44px] px-gutter-sm bg-surface border border-outline-variant rounded-md text-body-sm"
              >
                {GUJARAT_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-secondary">Going to</span>
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="min-h-[44px] px-gutter-sm bg-surface border border-outline-variant rounded-md text-body-sm"
              >
                {GUJARAT_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-label-md text-secondary">Pickup landmark</span>
              <input
                type="text"
                required
                value={pickupPoint}
                onChange={(e) => setPickupPoint(e.target.value)}
                className="min-h-[44px] px-gutter-sm bg-surface border border-outline-variant rounded-md text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-secondary">Drop-off landmark</span>
              <input
                type="text"
                required
                value={dropoffPoint}
                onChange={(e) => setDropoffPoint(e.target.value)}
                className="min-h-[44px] px-gutter-sm bg-surface border border-outline-variant rounded-md text-body-sm"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-label-md text-secondary">Date</span>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="min-h-[44px] px-gutter-sm bg-surface border border-outline-variant rounded-md text-body-sm tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-secondary">Departure time</span>
              <input
                type="time"
                required
                value={time24}
                onChange={(e) => setTime24(e.target.value)}
                className="min-h-[44px] px-gutter-sm bg-surface border border-outline-variant rounded-md text-body-sm tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-label-md text-secondary">Available seats</span>
              <select
                value={seats}
                onChange={(e) => setSeats(Number(e.target.value))}
                className="min-h-[44px] px-gutter-sm bg-surface border border-outline-variant rounded-md text-body-sm tabular-nums"
              >
                <option value={1}>1 seat</option>
                <option value={2}>2 seats</option>
                <option value={3}>3 seats</option>
                <option value={4}>4 seats</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-secondary">Price per seat (₹)</span>
              <input
                type="number"
                min={100}
                max={3000}
                required
                value={pricePerSeat}
                onChange={(e) => setPricePerSeat(Number(e.target.value))}
                className="min-h-[44px] px-gutter-sm bg-surface border border-outline-variant rounded-md text-body-sm tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-label-md text-secondary">Car model</span>
              <input
                type="text"
                required
                value={carModel}
                onChange={(e) => setCarModel(e.target.value)}
                className="min-h-[44px] px-gutter-sm bg-surface border border-outline-variant rounded-md text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-secondary">Registration number</span>
              <input
                type="text"
                required
                value={registration}
                onChange={(e) => setRegistration(e.target.value)}
                className="min-h-[44px] px-gutter-sm bg-surface border border-outline-variant rounded-md font-mono text-body-sm uppercase"
              />
            </label>
          </div>

          <div className="pt-gutter-sm flex items-center justify-end gap-gutter-sm border-t border-outline-variant/40">
            <button
              type="button"
              onClick={closePublishModal}
              className="min-h-[44px] px-gutter-lg rounded-md border border-outline-variant text-secondary font-label text-label-md hover:bg-surface-container-low"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] px-gutter-xl rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-secondary transition-colors duration-state-change"
            >
              {submitting ? 'Publishing...' : 'Publish ride'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
