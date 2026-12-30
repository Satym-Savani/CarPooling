'use client';

import type { Ride } from '@sahyatra/types';
import { formatINR } from '@sahyatra/utils';
import Link from 'next/link';
import Script from 'next/script';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getCityCoords, getPreviewPinPosition, getRideCoords } from '@/lib/geo';

interface GoogleMapsGlobal {
  maps: {
    Map: new (el: HTMLElement, opts: Record<string, unknown>) => {
      setZoom: (z: number) => void;
      getZoom: () => number;
      setMapTypeId: (type: string) => void;
      panTo: (pos: { lat: number; lng: number }) => void;
      fitBounds: (bounds: unknown) => void;
    };
    Marker: new (opts: Record<string, unknown>) => {
      addListener: (event: string, cb: () => void) => void;
      setMap: (map: unknown) => void;
    };
    LatLngBounds: new () => {
      extend: (pos: { lat: number; lng: number }) => void;
    };
    DirectionsService: new () => {
      route: (
        req: Record<string, unknown>,
        cb: (result: unknown, status: string) => void,
      ) => void;
    };
    DirectionsRenderer: new (opts: Record<string, unknown>) => {
      setDirections: (res: unknown) => void;
      setMap: (map: unknown) => void;
    };
    TravelMode: { DRIVING: string };
    SymbolPath: { CIRCLE: unknown };
  };
}

declare global {
  interface Window {
    gm_authFailure?: () => void;
  }
}

export interface GoogleRouteMapProps {
  rides: Ride[];
  selectedRideId: string | null;
  onSelectRide: (rideId: string) => void;
  originCity?: string;
  destinationCity?: string;
  onRefreshArea?: () => void;
  compact?: boolean;
}

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

export function GoogleRouteMap({
  rides,
  selectedRideId,
  onSelectRide,
  originCity = 'Ahmedabad',
  destinationCity = 'Mumbai',
  onRefreshArea,
  compact = false,
}: GoogleRouteMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<InstanceType<GoogleMapsGlobal['maps']['Map']> | null>(null);
  const markersRef = useRef<Array<InstanceType<GoogleMapsGlobal['maps']['Marker']>>>([]);

  const [mapReady, setMapReady] = useState(false);
  const [authFailed, setAuthFailed] = useState(false);
  const [layer, setLayer] = useState<'roadmap' | 'satellite'>('roadmap');
  const [zoomLevel, setZoomLevel] = useState(1);

  const useLiveMap = Boolean(API_KEY) && !authFailed;
  const selectedRide = rides.find((r) => r.id === selectedRideId) || rides[0] || null;

  const getGoogleMaps = () => (window as unknown as { google?: GoogleMapsGlobal }).google;

  useEffect(() => {
    if (!API_KEY) return;
    const prev = window.gm_authFailure;
    window.gm_authFailure = () => {
      setAuthFailed(true);
      prev?.();
    };
    return () => {
      window.gm_authFailure = prev;
    };
  }, []);

  const initMap = useCallback(() => {
    const g = getGoogleMaps();
    if (!useLiveMap || !g?.maps || !mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const originPos = getCityCoords(originCity);
      const destPos = getCityCoords(destinationCity);
      const center = {
        lat: (originPos.lat + destPos.lat) / 2,
        lng: (originPos.lng + destPos.lng) / 2,
      };

      const map = new g.maps.Map(mapContainerRef.current, {
        center,
        zoom: compact ? 7 : 7,
        mapTypeId: layer,
        disableDefaultUI: true,
        gestureHandling: 'cooperative',
        styles: [
          {
            featureType: 'poi.business',
            stylers: [{ visibility: 'off' }],
          },
        ],
      });
      mapInstanceRef.current = map;

      // Draw driving route using Directions API
      const directionsService = new g.maps.DirectionsService();
      const directionsRenderer = new g.maps.DirectionsRenderer({
        map,
        suppressMarkers: false,
        polylineOptions: {
          strokeColor: '#146B45',
          strokeWeight: 5,
          strokeOpacity: 0.92,
        },
      });

      directionsService.route(
        {
          origin: `${originCity}, India`,
          destination: `${destinationCity}, India`,
          travelMode: g.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === 'OK') {
            directionsRenderer.setDirections(result);
          }
        },
      );
    }

    setMapReady(true);
  }, [useLiveMap, originCity, destinationCity, layer, compact]);

  // Initialize if script was already loaded earlier
  useEffect(() => {
    if (useLiveMap && getGoogleMaps()?.maps) {
      initMap();
    }
  }, [useLiveMap, initMap]);

  // Sync ride price markers on live map
  useEffect(() => {
    const g = getGoogleMaps();
    const map = mapInstanceRef.current;
    if (!mapReady || !g?.maps || !map) return;

    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    rides.forEach((ride) => {
      const pos = getRideCoords(ride);
      const isSelected = ride.id === selectedRide?.id;
      const marker = new g.maps.Marker({
        position: pos,
        map,
        title: `${ride.origin} → ${ride.destination} (${formatINR(ride.pricePerSeat)})`,
        label: {
          text: formatINR(ride.pricePerSeat),
          color: isSelected ? '#FFFFFF' : '#172B3A',
          fontSize: '12px',
          fontWeight: '700',
        },
        icon: {
          path: g.maps.SymbolPath.CIRCLE,
          scale: isSelected ? 22 : 18,
          fillColor: isSelected ? '#146B45' : '#FFFFFF',
          fillOpacity: 1,
          strokeColor: isSelected ? '#FFFFFF' : '#C4C8C2',
          strokeWeight: 2,
        },
        zIndex: isSelected ? 10 : 1,
      });
      marker.addListener('click', () => {
        onSelectRide(ride.id);
        map.panTo(pos);
      });
      markersRef.current.push(marker);
    });
  }, [mapReady, rides, selectedRide?.id, onSelectRide]);

  // Sync layer toggle on live map
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (mapReady && map) {
      map.setMapTypeId(layer);
    }
  }, [layer, mapReady]);

  const handleZoom = (delta: number) => {
    const map = mapInstanceRef.current;
    if (mapReady && map) {
      map.setZoom((map.getZoom() || 7) + delta);
      return;
    }
    setZoomLevel((prev) => Math.max(0.85, Math.min(1.45, Number((prev + delta * 0.15).toFixed(2)))));
  };

  const handleRecenter = () => {
    const g = getGoogleMaps();
    const map = mapInstanceRef.current;
    if (mapReady && g?.maps && map) {
      const bounds = new g.maps.LatLngBounds();
      bounds.extend(getCityCoords(originCity));
      bounds.extend(getCityCoords(destinationCity));
      rides.forEach((r) => bounds.extend(getRideCoords(r)));
      map.fitBounds(bounds);
      return;
    }
    setZoomLevel(1);
    if (rides[0]) onSelectRide(rides[0].id);
  };

  const heightClass = compact ? 'h-[300px]' : 'h-[560px] lg:h-[680px]';

  return (
    <>
      {useLiveMap && (
        <Script
          src={`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(API_KEY)}&libraries=places`}
          strategy="afterInteractive"
          onReady={initMap}
        />
      )}

      <div
        className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-outline-variant/70 shadow-card bg-surface-container-low`}
      >
        {/* Live Google Maps Mount Point */}
        {useLiveMap && <div ref={mapContainerRef} className="w-full h-full" />}

        {/* Stitch Google Maps Vector Preview Fallback (when API key is not set or auth fails) */}
        {!useLiveMap && (
          <div className="relative w-full h-full overflow-hidden">
            <div
              className="w-full h-full transition-transform duration-surface-enter ease-surface-enter origin-center"
              style={{ transform: `scale(${zoomLevel})` }}
            >
              {compact ? (
                <svg
                  viewBox="0 0 720 260"
                  className="w-full h-full block select-none"
                  preserveAspectRatio="xMidYMid slice"
                  role="img"
                  aria-label={`Google Maps route preview from ${originCity} to ${destinationCity}`}
                >
                  <rect
                    width="720"
                    height="260"
                    fill={layer === 'satellite' ? '#2C3E38' : '#F1F3F4'}
                  />
                  {/* Arabian Sea coastal curve */}
                  <path
                    d="M0,155 Q180,145 360,185 Q520,215 720,200 L720,260 L0,260 Z"
                    fill={layer === 'satellite' ? '#173753' : '#D2E3FC'}
                  />
                  {/* Green park zones */}
                  <path
                    d="M140,35 Q210,18 270,48 Q230,85 155,75 Z"
                    fill={layer === 'satellite' ? '#234A36' : '#CEEAD6'}
                    opacity="0.8"
                  />
                  <path
                    d="M420,40 Q495,25 560,65 Q500,98 430,82 Z"
                    fill={layer === 'satellite' ? '#234A36' : '#CEEAD6'}
                    opacity="0.75"
                  />
                  {/* Subtle road grid */}
                  <g
                    stroke={layer === 'satellite' ? 'rgba(255,255,255,0.2)' : '#FFFFFF'}
                    strokeWidth="3.5"
                    fill="none"
                  >
                    <path d="M0,95 L720,75" />
                    <path d="M0,145 L720,165" />
                    <path d="M180,0 L165,260" />
                    <path d="M390,0 L410,260" />
                    <path d="M585,0 L560,260" />
                  </g>
                  {/* Route casing & polyline */}
                  <path
                    d="M 70 112 C 155 102, 200 124, 255 127 C 325 130, 375 138, 425 140 C 485 142, 520 144, 560 150"
                    stroke="#FFFFFF"
                    strokeWidth="10"
                    fill="none"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 70 112 C 155 102, 200 124, 255 127 C 325 130, 375 138, 425 140 C 485 142, 520 144, 560 150"
                    stroke={layer === 'satellite' ? '#24A66A' : '#146B45'}
                    strokeWidth="4.5"
                    fill="none"
                    strokeLinecap="round"
                  />
                  {/* Highway shields */}
                  <g transform="translate(148,96)">
                    <rect x="0" y="0" width="38" height="17" rx="4" fill="#FFFFFF" stroke="#5F6368" strokeWidth="1" />
                    <text x="19" y="12" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="9.5" fontWeight="600" fill="#3C4043">
                      NE 1
                    </text>
                  </g>
                  <g transform="translate(320,124)">
                    <rect x="0" y="0" width="44" height="17" rx="4" fill="#FFFFFF" stroke="#5F6368" strokeWidth="1" />
                    <text x="22" y="12" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="9.5" fontWeight="600" fill="#3C4043">
                      NH 48
                    </text>
                  </g>
                  {/* City endpoints & stops */}
                  <g fontFamily="Inter, sans-serif" fill={layer === 'satellite' ? '#F8FAF7' : '#172B3A'}>
                    <circle cx="70" cy="112" r="7" fill="#146B45" stroke="#FFFFFF" strokeWidth="2.5" />
                    <text x="70" y="94" fontSize="13" fontWeight="700" textAnchor="middle">
                      {originCity}
                    </text>

                    <circle cx="255" cy="127" r="5" fill="#24A66A" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="255" y="111" fontSize="11.5" fontWeight="600" textAnchor="middle">
                      Vadodara
                    </text>

                    <circle cx="425" cy="140" r="5" fill="#24A66A" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="425" y="124" fontSize="11.5" fontWeight="600" textAnchor="middle">
                      Surat
                    </text>

                    <circle cx="560" cy="150" r="7" fill="#172B3A" stroke="#FFFFFF" strokeWidth="2.5" />
                    <text x="560" y="132" fontSize="13" fontWeight="700" textAnchor="middle">
                      {destinationCity}
                    </text>
                  </g>
                </svg>
              ) : (
                <svg
                  viewBox="0 0 800 680"
                  className="w-full h-full block select-none"
                  preserveAspectRatio="xMidYMid slice"
                  role="img"
                  aria-label={`Google Maps route preview from ${originCity} to ${destinationCity}`}
                >
                  {/* Land / Satellite background */}
                  <rect
                    width="800"
                    height="680"
                    fill={layer === 'satellite' ? '#2C3E38' : '#F1F3F4'}
                  />
                  {/* Arabian Sea / Gulf of Khambhat (left coast, keeps InfoWindow & preview pill clean) */}
                  <path
                    d="M0,290 Q150,310 260,380 Q320,435 335,510 Q350,595 390,680 L0,680 Z"
                    fill={layer === 'satellite' ? '#173753' : '#D2E3FC'}
                  />
                  {/* Green Park / Forest zones */}
                  <path
                    d="M610,330 Q680,310 725,365 Q740,425 665,440 Q600,430 610,330 Z"
                    fill={layer === 'satellite' ? '#234A36' : '#CEEAD6'}
                    opacity="0.85"
                  />
                  <path
                    d="M540,515 Q615,495 655,550 Q625,605 555,585 Z"
                    fill={layer === 'satellite' ? '#234A36' : '#CEEAD6'}
                    opacity="0.8"
                  />
                  {/* Secondary road grid */}
                  <g
                    stroke={layer === 'satellite' ? 'rgba(255,255,255,0.22)' : '#FFFFFF'}
                    strokeWidth="4"
                    fill="none"
                  >
                    <path d="M180,90 L760,155" />
                    <path d="M260,210 L780,275" />
                    <path d="M320,330 L790,375" />
                    <path d="M360,465 L780,505" />
                    <path d="M390,585 L790,610" />
                    <path d="M510,40 L570,660" />
                    <path d="M675,50 L710,650" />
                  </g>
                  {/* Highway casing */}
                  <path
                    d="M480,130 C520,175 545,210 565,250 C585,295 545,355 515,405 C490,455 480,510 475,560"
                    stroke="#FFFFFF"
                    strokeWidth="11"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Active CarPooling Route Polyline */}
                  <path
                    d="M480,130 C520,175 545,210 565,250 C585,295 545,355 515,405 C490,455 480,510 475,560"
                    stroke={layer === 'satellite' ? '#24A66A' : '#146B45'}
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    fill="none"
                  />

                  {/* Highway Shields */}
                  <g transform="translate(540,185)">
                    <rect x="0" y="0" width="38" height="18" rx="4" fill="#FFFFFF" stroke="#5F6368" strokeWidth="1" />
                    <text x="19" y="13" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="10" fontWeight="600" fill="#3C4043">
                      NE 1
                    </text>
                  </g>
                  <g transform="translate(532,335)">
                    <rect x="0" y="0" width="44" height="18" rx="4" fill="#FFFFFF" stroke="#5F6368" strokeWidth="1" />
                    <text x="22" y="13" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="10" fontWeight="600" fill="#3C4043">
                      NH 48
                    </text>
                  </g>

                  {/* City Labels */}
                  <g
                    fontFamily="Inter, sans-serif"
                    fill={layer === 'satellite' ? '#F8FAF7' : '#3C4043'}
                  >
                    <circle cx="480" cy="130" r="6" fill="#172B3A" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="494" y="127" fontSize="13" fontWeight="700">
                      {originCity}
                    </text>

                    <circle cx="565" cy="250" r="4.5" fill="#5F6368" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="578" y="254" fontSize="12" fontWeight="600">
                      Vadodara
                    </text>

                    <circle cx="515" cy="405" r="4.5" fill="#5F6368" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="528" y="409" fontSize="12" fontWeight="600">
                      Surat
                    </text>

                    <circle cx="488" cy="495" r="4" fill="#5F6368" stroke="#FFFFFF" strokeWidth="1.5" />
                    <text x="500" y="499" fontSize="11" fontWeight="500">
                      Vapi
                    </text>

                    <circle cx="475" cy="560" r="6" fill="#172B3A" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="490" y="564" fontSize="13" fontWeight="700">
                      {destinationCity}
                    </text>
                  </g>
                </svg>
              )}

              {/* Interactive Price Pins */}
              {!compact &&
                rides.map((ride, idx) => {
                  const pos = getPreviewPinPosition(idx);
                  const active = ride.id === selectedRide?.id;
                  return (
                    <button
                      key={ride.id}
                      type="button"
                      onClick={() => onSelectRide(ride.id)}
                      style={{ top: pos.top, left: pos.left }}
                      aria-label={`Select ${ride.driver.name}'s ride for ${formatINR(ride.pricePerSeat)}`}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 px-gutter-sm py-1 rounded-full shadow-md font-label text-label-md tabular-nums transition-all duration-state-change hover:scale-105 ${
                        active
                          ? 'z-20 bg-primary text-on-primary border-2 border-surface-card scale-105'
                          : 'z-10 bg-surface-card text-secondary border border-outline-variant hover:border-primary'
                      }`}
                    >
                      {formatINR(ride.pricePerSeat)}
                    </button>
                  );
                })}
            </div>
          </div>
        )}

        {/* Top Left: Selected Pin Floating Info Card */}
        {!compact && selectedRide && (
          <div className="absolute top-4 left-4 z-20 w-[235px] sm:w-[260px] bg-surface-card rounded-lg p-gutter-md shadow-elevated border border-outline-variant/60">
            <div className="flex items-start justify-between gap-gutter-sm">
              <div className="min-w-0">
                <span className="text-label-sm text-primary uppercase tracking-wider block">
                  Pickup · {selectedRide.departureTime}
                </span>
                <h2 className="font-headline text-title-sm text-secondary mt-0.5 leading-snug">
                  {selectedRide.pickupPoint} → {selectedRide.dropoffPoint}
                </h2>
                <p className="text-body-sm text-on-surface-variant tabular-nums mt-0.5">
                  {selectedRide.driver.name} · {selectedRide.driver.rating.toFixed(1)} ★
                </p>
              </div>
              <span className="font-headline text-title-lg text-secondary tabular-nums shrink-0">
                {formatINR(selectedRide.pricePerSeat)}
              </span>
            </div>
            <div className="mt-gutter-sm pt-gutter-xs border-t border-outline-variant/40 flex items-center justify-between text-label-sm">
              <span className="text-outline tabular-nums">
                {selectedRide.seatsLeft} {selectedRide.seatsLeft === 1 ? 'seat' : 'seats'} left
              </span>
              <Link
                href={`/rides/${encodeURIComponent(selectedRide.id)}`}
                className="text-primary font-semibold hover:underline"
              >
                Open ride →
              </Link>
            </div>
          </div>
        )}

        {/* Top Right-Center: "Search this area" Pill */}
        {!compact && (
          <div className="hidden xl:block absolute top-4 right-36 z-20">
            <button
              type="button"
              onClick={onRefreshArea}
              className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full bg-surface-card text-secondary shadow-md border border-outline-variant/60 text-label-md hover:bg-surface-container-low transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-primary text-title-sm" aria-hidden="true">
                refresh
              </span>
              <span>Search this area</span>
            </button>
          </div>
        )}

        {/* Top Right: Map / Satellite Toggle */}
        <div className="absolute top-4 right-4 z-20 inline-flex bg-surface-card rounded-md shadow-md border border-outline-variant/60 overflow-hidden">
          <button
            type="button"
            onClick={() => setLayer('roadmap')}
            className={`px-gutter-sm py-1.5 text-label-sm transition-colors duration-state-change ${
              layer === 'roadmap'
                ? 'bg-surface-container-low text-secondary font-semibold'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            Map
          </button>
          <button
            type="button"
            onClick={() => setLayer('satellite')}
            className={`px-gutter-sm py-1.5 text-label-sm border-l border-outline-variant/50 transition-colors duration-state-change ${
              layer === 'satellite'
                ? 'bg-surface-container-low text-secondary font-semibold'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            Satellite
          </button>
        </div>

        {/* Bottom Left: Google Maps API status badge */}
        <div className="absolute bottom-4 left-4 z-20">
          {useLiveMap ? (
            <span className="inline-flex items-center gap-1.5 px-gutter-sm py-1 rounded-full bg-surface-card/95 border border-outline-variant/60 shadow-sm text-label-sm text-primary font-medium">
              <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
              <span>Live Google Maps</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-gutter-sm py-1 rounded-full bg-surface-card/95 border border-outline-variant/60 shadow-sm text-label-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-label-md text-primary" aria-hidden="true">
                map
              </span>
              <span>
                {authFailed
                  ? 'Google Maps key invalid — showing preview'
                  : 'Preview mode · Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY'}
              </span>
            </span>
          )}
        </div>

        {/* Bottom Right: Zoom & Recenter Controls */}
        <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-gutter-sm items-end">
          <button
            type="button"
            onClick={handleRecenter}
            aria-label="Center map on route"
            className="w-10 h-10 bg-surface-card text-secondary rounded-md shadow-md border border-outline-variant/60 flex items-center justify-center hover:bg-surface-container-low transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              my_location
            </span>
          </button>
          <div className="flex flex-col bg-surface-card rounded-md shadow-md border border-outline-variant/60 overflow-hidden">
            <button
              type="button"
              onClick={() => handleZoom(1)}
              aria-label="Zoom in"
              className="w-10 h-10 text-secondary flex items-center justify-center hover:bg-surface-container-low border-b border-outline-variant/50"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleZoom(-1)}
              aria-label="Zoom out"
              className="w-10 h-10 text-secondary flex items-center justify-center hover:bg-surface-container-low"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                remove
              </span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
