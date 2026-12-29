'use client';

import { GUJARAT_CITIES, formatINR } from '@sahyatra/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useSahyatra } from '@/components/SahyatraProvider';
import { POPULAR_ROUTES } from '@/lib/store';

const QUICK_CHIPS = [
  { origin: 'Ahmedabad', destination: 'Vadodara' },
  { origin: 'Surat', destination: 'Mumbai' },
  { origin: 'Rajkot', destination: 'Ahmedabad' },
  { origin: 'Gandhinagar', destination: 'Surat' },
];

const REVIEWS = [
  {
    id: 'rev-1',
    author: 'Priya Mehta',
    role: 'Passenger · Ahmedabad → Vadodara',
    avatar: '/images/driver_priya.jpg',
    quote:
      'I travel from Ahmedabad to Vadodara twice a week for client meetings. Being picked up near SG Highway and dropped at Alkapuri for ₹220 is unbeatable.',
  },
  {
    id: 'rev-2',
    author: 'Aarav Patel',
    role: 'Verified Driver · Ahmedabad → Mumbai',
    avatar: '/images/driver_aarav.jpg',
    quote:
      'Driving alone to Mumbai every second Friday used to cost me ₹4,500 in fuel and tolls. Sharing 3 seats on CarPooling covers almost 70% of my trip cost.',
  },
  {
    id: 'rev-3',
    author: 'Rohan Desai',
    role: 'Passenger · Surat → Mumbai',
    avatar: '/images/driver_rohan.jpg',
    quote:
      'Clean UI, verified profiles, and instant UPI booking. Much more comfortable and predictable than crowded state buses between Surat and Mumbai.',
  },
];

const FAQ_ITEMS = [
  {
    id: 'faq-1',
    question: 'How are drivers verified on CarPooling?',
    answer:
      'Every driver must verify their +91 mobile number, government-issued ID (Aadhaar or Passport), and a valid Indian Driving Licence along with vehicle registration (RC) before publishing any journey.',
  },
  {
    id: 'faq-2',
    question: 'How does pricing and UPI payment work?',
    answer:
      'Drivers set a fair cost-sharing price per seat within our route guidelines. Passengers pay securely via UPI, debit/credit card, or net banking, and funds are released to the driver after the ride starts.',
  },
  {
    id: 'faq-3',
    question: 'What happens if I need to cancel my seat?',
    answer:
      'Cancel up to 24 hours before departure for a full refund to your original UPI or bank account. Cancellations within 24 hours follow our transparent partial-refund policy shown before checkout.',
  },
];

export default function HomePage() {
  const router = useRouter();
  const { openPublishModal, showToast } = useSahyatra();

  const [origin, setOrigin] = useState('Ahmedabad');
  const [destination, setDestination] = useState('Mumbai');
  const [date, setDate] = useState('2026-12-28');
  const [seats, setSeats] = useState('1');

  const handleSwap = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (origin.trim()) params.set('from', origin.trim());
    if (destination.trim()) params.set('to', destination.trim());
    if (date) params.set('date', date);
    if (seats) params.set('seats', seats);
    router.push(`/rides?${params.toString()}`);
  };

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section id="search-rides" className="relative bg-secondary overflow-hidden">
        <div className="relative md:min-h-[540px] flex items-center">
          <img
            src="/images/hero_indian_highway.jpg"
            alt="Modern SUV driving smoothly on a sunlit Indian expressway"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-secondary/80 md:bg-secondary/75" />

          <div className="relative z-10 max-w-7xl mx-auto w-full px-page-margin-mobile md:px-page-margin py-gutter-xl md:py-section">
            <div className="max-w-2xl flex flex-col gap-gutter-md mb-gutter-lg md:mb-gutter-xl">
              <span
                role="status"
                className="inline-flex items-center gap-gutter-xs self-start px-gutter-sm py-1 rounded-full bg-primary-container text-on-primary-container"
              >
                <span className="material-symbols-outlined text-label-md icon-filled" aria-hidden="true">
                  verified
                </span>
                <span className="text-label-sm">Now live across Gujarat &amp; Mumbai</span>
              </span>
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-secondary text-balance">
                Your journey. Shared.
              </h1>
              <p className="text-body-md md:text-body-lg text-on-secondary/90 text-pretty max-w-xl">
                Travel together, save money and make every journey more affordable.
              </p>
            </div>

            <form
              onSubmit={handleSearch}
              className="bg-surface-card rounded-lg p-gutter-md md:p-gutter-lg shadow-elevated border border-outline-variant/40"
            >
              <div className="grid grid-cols-12 gap-gutter-sm md:gap-gutter-md items-end relative">
                <div className="col-span-12 md:col-span-3">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="text-label-sm md:text-label-md text-secondary">Leaving from</span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined absolute left-3 text-primary pointer-events-none"
                        aria-hidden="true"
                      >
                        trip_origin
                      </span>
                      <input
                        type="text"
                        list="gujarat-cities"
                        value={origin}
                        onChange={(e) => setOrigin(e.target.value)}
                        placeholder="City or pickup point"
                        className="w-full min-h-[44px] md:min-h-[48px] pl-10 pr-10 md:pr-gutter-md bg-surface text-on-surface border border-outline-variant rounded-md text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                      />
                    </div>
                  </label>
                </div>

                <div className="col-span-12 md:col-span-1 flex justify-end md:justify-center md:pb-1 -my-5 md:my-0 z-10 pr-2 md:pr-0 pointer-events-none md:pointer-events-auto">
                  <button
                    type="button"
                    onClick={handleSwap}
                    aria-label="Swap origin and destination"
                    className="pointer-events-auto inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 bg-surface-container-low text-secondary border border-outline-variant rounded-full transition-colors duration-state-change hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-sm md:shadow-none"
                  >
                    <span className="material-symbols-outlined text-title-md md:text-title-lg" aria-hidden="true">
                      swap_horiz
                    </span>
                  </button>
                </div>

                <div className="col-span-12 md:col-span-3">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="text-label-sm md:text-label-md text-secondary">Going to</span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined absolute left-3 text-secondary pointer-events-none"
                        aria-hidden="true"
                      >
                        location_on
                      </span>
                      <input
                        type="text"
                        list="gujarat-cities"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder="City or drop-off point"
                        className="w-full min-h-[44px] md:min-h-[48px] pl-10 pr-gutter-md bg-surface text-on-surface border border-outline-variant rounded-md text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                      />
                    </div>
                  </label>
                </div>

                <div className="col-span-6 md:col-span-2">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="text-label-sm md:text-label-md text-secondary">Departure date</span>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full min-h-[44px] md:min-h-[48px] px-gutter-sm md:px-gutter-md bg-surface text-on-surface border border-outline-variant rounded-md text-body-sm md:text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                    />
                  </label>
                </div>

                <div className="col-span-6 md:col-span-1">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="text-label-sm md:text-label-md text-secondary">Seats</span>
                    <select
                      value={seats}
                      onChange={(e) => setSeats(e.target.value)}
                      className="w-full min-h-[44px] md:min-h-[48px] px-gutter-sm bg-surface text-on-surface border border-outline-variant rounded-md text-body-sm md:text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                    >
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3</option>
                      <option value="4">4</option>
                    </select>
                  </label>
                </div>

                <div className="col-span-12 md:col-span-2 mt-1 md:mt-0">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[48px] px-gutter-lg bg-primary text-on-primary rounded-md font-label text-label-lg transition-colors duration-state-change hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      search
                    </span>
                    <span>Search rides</span>
                  </button>
                </div>
              </div>

              <div className="mt-gutter-md pt-gutter-sm border-t border-outline-variant/40 flex flex-wrap items-center gap-gutter-sm">
                <span className="text-label-sm text-outline">Popular cities:</span>
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={`${chip.origin}-${chip.destination}`}
                    type="button"
                    onClick={() => {
                      setOrigin(chip.origin);
                      setDestination(chip.destination);
                    }}
                    className="px-gutter-sm py-1 rounded-full bg-surface-container-low text-secondary text-label-sm hover:bg-surface-container transition-colors duration-state-change"
                  >
                    {chip.origin} → {chip.destination}
                  </button>
                ))}
              </div>

              <datalist id="gujarat-cities">
                {GUJARAT_CITIES.map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>
            </form>
          </div>
        </div>
      </section>

      {/* Popular Routes */}
      <section className="max-w-7xl mx-auto px-page-margin-mobile md:px-page-margin py-section-sm md:py-section">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-gutter-lg md:mb-gutter-xl">
          <div>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-secondary text-balance">
              Popular routes in Gujarat
            </h2>
            <p className="text-body-sm md:text-body-md text-on-surface-variant mt-gutter-xs text-pretty">
              Daily intercity rides along expressways with transparent per-seat cost sharing.
            </p>
          </div>
          <Link
            href="/rides"
            className="text-label-lg text-primary hover:text-secondary flex items-center gap-gutter-xs shrink-0"
          >
            <span>View all routes</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-sm md:gap-gutter-lg items-stretch">
          {POPULAR_ROUTES.map((route) => (
            <Link
              key={route.id}
              href={`/rides?from=${encodeURIComponent(route.origin)}&to=${encodeURIComponent(route.destination)}`}
              className="h-full bg-surface-card text-on-surface-card rounded-md md:rounded-lg p-gutter-md md:p-gutter-lg shadow-card border border-outline-variant/50 flex items-center justify-between gap-gutter-md transition-colors duration-state-change hover:border-primary"
            >
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <h3 className="font-title text-title-md md:text-title-lg text-secondary">
                  {route.origin} → {route.destination}
                </h3>
                <p className="text-body-sm text-on-surface-variant tabular-nums">
                  {route.highway} · {route.duration} · {route.ridesToday} rides today
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="font-headline text-title-lg md:text-headline-sm text-primary tabular-nums block">
                  {formatINR(route.priceFrom)}
                </span>
                <span className="text-label-sm text-outline">per seat</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How Carpooling Works */}
      <section id="how-it-works" className="bg-surface-container-low py-section-sm md:py-section">
        <div className="max-w-7xl mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="max-w-2xl mb-gutter-lg md:mb-gutter-xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-secondary text-balance">
              How carpooling works
            </h2>
            <p className="text-body-sm md:text-body-md text-on-surface-variant mt-gutter-xs text-pretty">
              Book a verified intercity seat in under two minutes with clear pickup points and UPI checkout.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm md:gap-gutter-lg items-stretch">
            <article className="h-full bg-surface-card rounded-md md:rounded-lg p-gutter-md md:p-gutter-lg shadow-card border border-outline-variant/40 flex md:flex-col items-start gap-gutter-md">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined md:text-headline-sm" aria-hidden="true">
                  search
                </span>
              </div>
              <div>
                <h3 className="font-headline text-title-md md:text-title-lg text-secondary">
                  Find a ride on your route
                </h3>
                <p className="text-body-sm md:text-body-md text-on-surface-variant mt-1 md:mt-2 text-pretty">
                  Enter your origin, destination, and travel date. Compare departure times, pickup landmarks, and verified driver ratings.
                </p>
              </div>
            </article>

            <article className="h-full bg-surface-card rounded-md md:rounded-lg p-gutter-md md:p-gutter-lg shadow-card border border-outline-variant/40 flex md:flex-col items-start gap-gutter-md">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined md:text-headline-sm" aria-hidden="true">
                  event_seat
                </span>
              </div>
              <div>
                <h3 className="font-headline text-title-md md:text-title-lg text-secondary">
                  Book seats with UPI or card
                </h3>
                <p className="text-body-sm md:text-body-md text-on-surface-variant mt-1 md:mt-2 text-pretty">
                  Reserve your seat instantly online. Your payment is held safely until your journey begins, with clear cancellation terms.
                </p>
              </div>
            </article>

            <article className="h-full bg-surface-card rounded-md md:rounded-lg p-gutter-md md:p-gutter-lg shadow-card border border-outline-variant/40 flex md:flex-col items-start gap-gutter-md">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined md:text-headline-sm" aria-hidden="true">
                  commute
                </span>
              </div>
              <div>
                <h3 className="font-headline text-title-md md:text-title-lg text-secondary">
                  Meet &amp; travel together
                </h3>
                <p className="text-body-sm md:text-body-md text-on-surface-variant mt-1 md:mt-2 text-pretty">
                  Coordinate pickup via in-app chat, hop in at your highway or city landmark, and review each other after arrival.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Safety */}
      <section id="safety" className="max-w-7xl mx-auto px-page-margin-mobile md:px-page-margin py-section-sm md:py-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <span className="inline-flex items-center gap-gutter-xs self-start px-gutter-sm py-1 rounded-full bg-primary-container text-on-primary-container">
              <span className="material-symbols-outlined text-label-md icon-filled" aria-hidden="true">
                shield
              </span>
              <span className="text-label-sm">Trust &amp; Safety First</span>
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-secondary text-balance">
              Verified drivers and passenger safety at every kilometre
            </h2>
            <p className="text-body-md text-on-surface-variant text-pretty">
              CarPooling is built for Indian families, students, and daily professionals. Every member verifies their mobile number and government ID before travelling.
            </p>
            <div className="pt-gutter-sm">
              <button
                type="button"
                onClick={() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg bg-secondary text-on-secondary rounded-md font-label text-label-lg hover:bg-primary transition-colors duration-state-change"
              >
                <span>Explore Safety Centre</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md md:gap-gutter-lg items-stretch">
            <article className="h-full bg-surface-card rounded-lg p-gutter-lg shadow-card border border-outline-variant/50 flex flex-col gap-gutter-sm">
              <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
                badge
              </span>
              <h3 className="font-headline text-title-lg text-secondary">Aadhaar &amp; DL verified</h3>
              <p className="text-body-sm text-on-surface-variant text-pretty">
                Drivers submit their driving licence, RC details, and government ID before publishing any ride.
              </p>
            </article>

            <article className="h-full bg-surface-card rounded-lg p-gutter-lg shadow-card border border-outline-variant/50 flex flex-col gap-gutter-sm">
              <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
                savings
              </span>
              <h3 className="font-headline text-title-lg text-secondary">Save up to 60% on travel</h3>
              <p className="text-body-sm text-on-surface-variant text-pretty">
                Fair, capped cost-sharing makes intercity AC car travel more affordable than last-minute cabs.
              </p>
            </article>

            <article className="h-full bg-surface-card rounded-lg p-gutter-lg shadow-card border border-outline-variant/50 flex flex-col gap-gutter-sm">
              <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
                share_location
              </span>
              <h3 className="font-headline text-title-lg text-secondary">Live ride sharing &amp; SOS</h3>
              <p className="text-body-sm text-on-surface-variant text-pretty">
                Share your live route link with family on WhatsApp and access 24/7 emergency assistance anytime.
              </p>
            </article>

            <article className="h-full bg-surface-card rounded-lg p-gutter-lg shadow-card border border-outline-variant/50 flex flex-col gap-gutter-sm">
              <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
                forum
              </span>
              <h3 className="font-headline text-title-lg text-secondary">Two-way reviews &amp; chat</h3>
              <p className="text-body-sm text-on-surface-variant text-pretty">
                Read real ratings from past passengers and confirm exact pickup spots in-app without sharing personal numbers.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Publish Ride CTA */}
      <section id="offer-ride" className="max-w-7xl mx-auto px-page-margin-mobile md:px-page-margin pb-section-sm md:pb-section">
        <div className="bg-secondary text-on-secondary rounded-lg md:rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 p-gutter-lg md:p-gutter-xl lg:p-section flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-secondary text-balance">
              Driving between cities? Share empty seats and cover your fuel.
            </h2>
            <p className="text-body-sm md:text-body-lg text-on-secondary/85 text-pretty max-w-xl">
              Publish your route from Ahmedabad, Vadodara, or Surat in 2 minutes. Set your own per-seat price, approve passengers, and receive payouts directly to your bank or UPI.
            </p>
            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
              <button
                type="button"
                onClick={openPublishModal}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm min-h-[48px] px-gutter-xl bg-accent text-on-accent rounded-md font-label text-label-lg hover:bg-primary-container transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  directions_car
                </span>
                <span>Publish a ride</span>
              </button>
              <span className="text-body-sm text-on-secondary/80 tabular-nums">
                Drivers save an average of ₹4,200/month
              </span>
            </div>
          </div>
          <div className="lg:col-span-5 h-full min-h-[240px] md:min-h-[300px]">
            <img
              src="/images/driver_publish_car.jpg"
              alt="Indian travellers loading a weekend bag into a modern car on a scenic highway"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-surface-container-low py-section-sm md:py-section">
        <div className="max-w-7xl mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="mb-gutter-lg md:mb-gutter-xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-secondary">
              Trusted by Gujarat commuters
            </h2>
            <p className="text-body-sm md:text-body-md text-on-surface-variant mt-gutter-xs">
              Rated 4.8 out of 5 across 14,000+ completed intercity journeys.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md md:gap-gutter-lg items-stretch">
            {REVIEWS.map((review) => (
              <article
                key={review.id}
                className="h-full bg-surface-card rounded-lg p-gutter-lg shadow-card border border-outline-variant/40 flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center gap-1 text-primary" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <span
                        key={idx}
                        className="material-symbols-outlined text-title-md icon-filled"
                        aria-hidden="true"
                      >
                        star
                      </span>
                    ))}
                  </div>
                  <p className="text-body-md text-on-surface text-pretty">&ldquo;{review.quote}&rdquo;</p>
                </div>
                <div className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-outline-variant/40">
                  <img
                    src={review.avatar}
                    alt={review.author}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-title-sm text-secondary font-semibold">{review.author}</p>
                    <p className="text-label-sm text-outline">{review.role}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-4xl mx-auto px-page-margin-mobile md:px-page-margin py-section-sm md:py-section">
        <div className="text-center mb-gutter-lg md:mb-gutter-xl">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-secondary">
            Frequently asked questions
          </h2>
          <p className="text-body-sm md:text-body-md text-on-surface-variant mt-gutter-xs">
            Everything you need to know about carpooling on CarPooling.
          </p>
        </div>

        <div className="flex flex-col gap-gutter-md">
          {FAQ_ITEMS.map((item, idx) => (
            <details
              key={item.id}
              open={idx === 0}
              className="bg-surface-card rounded-lg p-gutter-lg border border-outline-variant/50 shadow-card"
            >
              <summary className="font-title text-title-md text-secondary cursor-pointer flex items-center justify-between gap-gutter-md list-none">
                <span>{item.question}</span>
                <span
                  className="material-symbols-outlined text-primary faq-chevron transition-transform duration-surface-enter shrink-0"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </summary>
              <p className="text-body-md text-on-surface-variant mt-gutter-sm text-pretty">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* App Download */}
      <section className="max-w-7xl mx-auto px-page-margin-mobile md:px-page-margin pb-section-sm md:pb-section">
        <div className="bg-surface-container-low rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg border border-outline-variant/40">
          <div className="max-w-xl flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-sm md:text-headline-md text-secondary">
              Take CarPooling on the highway
            </h2>
            <p className="text-body-sm md:text-body-md text-on-surface-variant text-pretty">
              Get instant ride alerts, live pickup tracking, and one-tap UPI booking on iOS and Android.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-md shrink-0">
            <button
              type="button"
              onClick={() => showToast('CarPooling iOS app is launching soon across Gujarat!')}
              className="inline-flex items-center gap-gutter-sm min-h-[48px] px-gutter-lg bg-secondary text-on-secondary rounded-md hover:bg-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                phone_iphone
              </span>
              <span className="text-left">
                <span className="block text-label-sm opacity-80">Download on the</span>
                <span className="block text-label-lg">App Store</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => showToast('CarPooling Android app is launching soon across Gujarat!')}
              className="inline-flex items-center gap-gutter-sm min-h-[48px] px-gutter-lg bg-secondary text-on-secondary rounded-md hover:bg-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                android
              </span>
              <span className="text-left">
                <span className="block text-label-sm opacity-80">Get it on</span>
                <span className="block text-label-lg">Google Play</span>
              </span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
