import type { Ride } from '@sahyatra/types';

export interface LatLng {
  lat: number;
  lng: number;
}

export const CITY_COORDS: Record<string, LatLng> = {
  Ahmedabad: { lat: 23.0225, lng: 72.5714 },
  Vadodara: { lat: 22.3072, lng: 73.1812 },
  Surat: { lat: 21.1702, lng: 72.8311 },
  Rajkot: { lat: 22.3039, lng: 70.8022 },
  Gandhinagar: { lat: 23.2156, lng: 72.6369 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
};

export const LANDMARK_COORDS: Record<string, LatLng> = {
  'CTM Express Highway': { lat: 22.9908, lng: 72.6258 },
  'SG Highway (Iskcon)': { lat: 23.0273, lng: 72.5071 },
  'Paldi Cross Road': { lat: 23.0124, lng: 72.5624 },
  'Science City Circle': { lat: 23.0715, lng: 72.5177 },
  'Alkapuri Circle': { lat: 22.3106, lng: 73.1726 },
  'Expressway Exit (Amit Nagar)': { lat: 22.3227, lng: 73.2089 },
  'Gotri Cross Road': { lat: 22.3161, lng: 73.1449 },
  'Kamrej Toll Plaza': { lat: 21.2695, lng: 72.9574 },
  'Adajan Patiya': { lat: 21.1959, lng: 72.7933 },
  'Dumas Road': { lat: 21.1418, lng: 72.7709 },
  'Greenland Chowkdi': { lat: 22.3193, lng: 70.8226 },
  'Kalawad Road': { lat: 22.2756, lng: 70.7728 },
  '150ft Ring Road': { lat: 22.2855, lng: 70.7819 },
  Pathikashram: { lat: 23.2233, lng: 72.6487 },
  'Infocity Gate': { lat: 23.1924, lng: 72.6384 },
  'Sargasan Cross Road': { lat: 23.1912, lng: 72.6203 },
  'Borivali East': { lat: 19.2288, lng: 72.854 },
  'Thane West': { lat: 19.2183, lng: 72.9781 },
  'Bandra West': { lat: 19.0596, lng: 72.8295 },
  'Dadar TT': { lat: 19.0178, lng: 72.8478 },
};

// Preview SVG coordinates (percent) placed in the right-center corridor clear of InfoWindow and controls
const PREVIEW_PIN_POSITIONS: Array<{ top: number; left: number }> = [
  { top: 20, left: 60 },
  { top: 31, left: 67 },
  { top: 50, left: 64 },
  { top: 68, left: 60 },
  { top: 82, left: 57 },
  { top: 41, left: 71 },
];

export function getRideCoords(ride: Ride): LatLng {
  return (
    LANDMARK_COORDS[ride.pickupPoint] ||
    CITY_COORDS[ride.origin] || { lat: 22.3072, lng: 73.1812 }
  );
}

export function getCityCoords(city: string): LatLng {
  return CITY_COORDS[city] || { lat: 21.1702, lng: 72.8311 };
}

export function getPreviewPinPosition(index: number): { top: string; left: string } {
  const pos = PREVIEW_PIN_POSITIONS[index % PREVIEW_PIN_POSITIONS.length];
  return { top: `${pos.top}%`, left: `${pos.left}%` };
}
