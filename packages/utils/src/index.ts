export const GUJARAT_CITIES = [
  'Ahmedabad',
  'Vadodara',
  'Surat',
  'Rajkot',
  'Gandhinagar',
  'Mumbai',
] as const;

export const PICKUP_POINTS: Record<string, string[]> = {
  Ahmedabad: ['CTM Express Highway', 'SG Highway (Iskcon)', 'Paldi Cross Road', 'Science City Circle'],
  Vadodara: ['Alkapuri Circle', 'Expressway Exit (Amit Nagar)', 'Gotri Cross Road'],
  Surat: ['Kamrej Toll Plaza', 'Adajan Patiya', 'Dumas Road'],
  Rajkot: ['Greenland Chowkdi', 'Kalawad Road', '150ft Ring Road'],
  Gandhinagar: ['Pathikashram', 'Infocity Gate', 'Sargasan Cross Road'],
  Mumbai: ['Borivali East', 'Thane West', 'Bandra West', 'Dadar TT'],
};

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatDateLabel(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getDepartureBucket(minutes: number): 'early' | 'morning' | 'afternoon' | 'evening' {
  if (minutes < 540) return 'early';
  if (minutes < 720) return 'morning';
  if (minutes < 1020) return 'afternoon';
  return 'evening';
}

export function formatTo12Hour(time24: string): { label: string; minutes: number } {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr || 7);
  const m = Number(mStr || 0);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return {
    label: `${h12}:${String(m).padStart(2, '0')} ${period}`,
    minutes: h * 60 + m,
  };
}
