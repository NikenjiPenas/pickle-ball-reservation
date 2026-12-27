import type { AddOn, Court, OpenPlaySession } from '../types';

export const CLUB_IMAGES = {
  hero: '/src/assets/images/hero_pickleball_club_1798344942441.jpg',
  indoor: '/src/assets/images/court_indoor_pro_1798344942810.jpg',
  covered: '/src/assets/images/court_covered_pavilion_1798344943582.jpg',
  outdoor: '/src/assets/images/court_outdoor_twilight_1798344943857.jpg',
  gear: '/src/assets/images/pickleball_paddle_gear_1798344943037.jpg',
} as const;

export const COURTS: Court[] = [
  {
    id: 'court-1',
    number: 1,
    name: 'Center Show Court',
    environment: 'indoor',
    environmentLabel: 'Indoor AC',
    surface: 'Pro Cushion Acrylic (7-Layer)',
    lighting: 'Glare-Free Linear LED · 750 lux',
    ceilingHeight: '32 ft clear span',
    isChampionship: true,
    rateOffPeak: 38,
    ratePeak: 48,
    capacity: 'Up to 4 players · 24 spectator seats',
    image: CLUB_IMAGES.indoor,
    description:
      'Climate-controlled championship court built with acoustic oak wall paneling, tournament net tensioning, and generous baseline run-off for competitive doubles.',
    features: ['Climate controlled (68°F)', 'USAPA tournament run-off', 'Oak spectator benching', 'Courtside scoreboard ready'],
  },
  {
    id: 'court-2',
    number: 2,
    name: 'Indoor North Court',
    environment: 'indoor',
    environmentLabel: 'Indoor AC',
    surface: 'Pro Cushion Acrylic (7-Layer)',
    lighting: 'Glare-Free Linear LED · 750 lux',
    ceilingHeight: '32 ft clear span',
    rateOffPeak: 34,
    ratePeak: 44,
    capacity: 'Up to 4 players',
    image: CLUB_IMAGES.indoor,
    description:
      'Identical tournament acrylic bounce and true ball speed to Center Court in an enclosed, wind-free setting ideal for focused drilling and evening league matches.',
    features: ['Climate controlled (68°F)', 'Zero wind drift', 'Ball machine outlet', 'Filtered water station'],
  },
  {
    id: 'court-3',
    number: 3,
    name: 'Cedar Pavilion East',
    environment: 'covered',
    environmentLabel: 'Covered',
    surface: 'Tournament Matte Acrylic',
    lighting: 'Diffused Overhead LED · 620 lux',
    ceilingHeight: '28 ft pitched cedar canopy',
    isChampionship: true,
    rateOffPeak: 32,
    ratePeak: 42,
    capacity: 'Up to 4 players · shaded lounge',
    image: CLUB_IMAGES.covered,
    description:
      'Sheltered beneath a sweeping cedar slat roof with open landscaped sides for natural cross-breeze, rain protection, and glare-free daylight play all afternoon.',
    features: ['Full rain & UV canopy', 'Natural cross-ventilation', 'Shaded cedar benching', 'Direct garden access'],
  },
  {
    id: 'court-4',
    number: 4,
    name: 'Cedar Pavilion West',
    environment: 'covered',
    environmentLabel: 'Covered',
    surface: 'Tournament Matte Acrylic',
    lighting: 'Diffused Overhead LED · 620 lux',
    ceilingHeight: '28 ft pitched cedar canopy',
    rateOffPeak: 32,
    ratePeak: 42,
    capacity: 'Up to 4 players',
    image: CLUB_IMAGES.covered,
    description:
      'Paired beside Pavilion East for back-to-back doubles rotations, social ladders, and morning coaching clinics protected from midday sun and light showers.',
    features: ['Full rain & UV canopy', 'Adjacent doubles seating', 'Low-glare matte lines', 'Gear hooks & bench'],
  },
  {
    id: 'court-5',
    number: 5,
    name: 'Pine Grove Outdoor A',
    environment: 'outdoor',
    environmentLabel: 'Outdoor Lit',
    surface: 'Weather-Sealed Hard Acrylic',
    lighting: 'Anti-Glare Perimeter Poles · 580 lux',
    rateOffPeak: 28,
    ratePeak: 36,
    capacity: 'Up to 4 players',
    image: CLUB_IMAGES.outdoor,
    description:
      'Framed by tall pines and sleek chain-free perimeter fencing, equipped with precision night lighting for crisp twilight sessions under an open evening sky.',
    features: ['Dusk-to-11 PM LED poles', 'Dedicated divider fencing', 'Fast-draining acrylic slope', 'Crisp sightlines'],
  },
  {
    id: 'court-6',
    number: 6,
    name: 'Pine Grove Outdoor B',
    environment: 'outdoor',
    environmentLabel: 'Outdoor Lit',
    surface: 'Weather-Sealed Hard Acrylic',
    lighting: 'Anti-Glare Perimeter Poles · 580 lux',
    rateOffPeak: 28,
    ratePeak: 36,
    capacity: 'Up to 4 players',
    image: CLUB_IMAGES.outdoor,
    description:
      'Full regulation outdoor court ideal for casual foursomes, sunset drop-ins, and weekend match play with quick entry straight from the club courtyard.',
    features: ['Dusk-to-11 PM LED poles', 'Courtyard side entrance', 'Dedicated divider fencing', 'Breeze-buffered north side'],
  },
];

export const ADD_ONS: AddOn[] = [
  {
    id: 'paddle',
    name: 'Carbon Paddle Rental',
    description: 'Raw T700 carbon fiber demo paddle, sanitized before every booking',
    price: 6,
    unitLabel: 'per paddle',
  },
  {
    id: 'balls',
    name: 'Tournament Ball Pack',
    description: 'Canister of 3 outdoor or indoor seamless match balls to keep',
    price: 10,
    unitLabel: 'per pack',
  },
  {
    id: 'hopper',
    name: 'Practice Ball Hopper',
    description: 'Basket of 50 drill balls for serves, dinks, and third-shot drops',
    price: 8,
    unitLabel: 'per session',
  },
  {
    id: 'towel',
    name: 'Chilled Court Towel Set',
    description: 'Two heavy cotton towels chilled at the front desk before play',
    price: 5,
    unitLabel: 'per set',
  },
];

// Hours available to reserve (start hour in 24h time, club operates 6:00 AM - 10:00 PM)
export const OPERATING_HOURS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

// Peak hours: 7–10 AM and 5–9 PM weekdays, plus 8 AM–1 PM weekends
export function isPeakHour(hour: number, dayOfWeek: number): boolean {
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  if (isWeekend) {
    return hour >= 8 && hour < 14;
  }
  return (hour >= 7 && hour < 10) || (hour >= 17 && hour < 21);
}

export function getHourlyRate(court: Court, hour: number, dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return isPeakHour(hour, dateObj.getDay()) ? court.ratePeak : court.rateOffPeak;
}

export const OPEN_PLAY_SESSIONS: OpenPlaySession[] = [
  {
    id: 'op-sunrise-social',
    title: 'Sunrise Social Doubles',
    dateOffset: 0,
    startHour: 7,
    durationMinutes: 90,
    courtId: 'court-3',
    skillTier: '2.5–3.0 Social',
    host: 'Maya Lin',
    price: 12,
    capacity: 12,
    baseEnrolled: 9,
    description: 'Friendly paddle-rack rotation focused on steady rallies, serve consistency, and relaxed morning games.',
  },
  {
    id: 'op-midday-ladder',
    title: 'Intermediate King of the Court',
    dateOffset: 0,
    startHour: 12,
    durationMinutes: 90,
    courtId: 'court-1',
    skillTier: '3.5 Intermediate',
    host: 'David Reyes',
    price: 14,
    capacity: 12,
    baseEnrolled: 10,
    description: 'Timed 12-minute rotating rounds moving up and down courts by differential. Balls included.',
  },
  {
    id: 'op-twilight-dupr',
    title: 'Evening 4.0+ Challenge Play',
    dateOffset: 0,
    startHour: 18,
    durationMinutes: 120,
    courtId: 'court-5',
    skillTier: '4.0+ Competitive',
    host: 'Marcus Bell',
    price: 16,
    capacity: 8,
    baseEnrolled: 6,
    description: 'Fast-paced doubles matchups with verified partner rotation under the Pine Grove night lights.',
  },
  {
    id: 'op-third-shot-clinic',
    title: 'Third-Shot Drop & Reset Clinic',
    dateOffset: 1,
    startHour: 9,
    durationMinutes: 90,
    courtId: 'court-2',
    skillTier: 'Clinic',
    host: 'Hannah Park',
    price: 28,
    capacity: 8,
    baseEnrolled: 5,
    description: 'Small-group coaching covering soft transitions from baseline to kitchen, grip pressure, and live point drills.',
  },
  {
    id: 'op-weekend-mixer',
    title: 'Pavilion All-Levels Mixer',
    dateOffset: 1,
    startHour: 17,
    durationMinutes: 120,
    courtId: 'court-4',
    skillTier: '2.5–3.0 Social',
    host: 'Maya Lin',
    price: 12,
    capacity: 12,
    baseEnrolled: 8,
    description: 'Open social play beneath the cedar pavilion with balanced partner pairing and complimentary hydration.',
  },
  {
    id: 'op-doubles-strategy',
    title: 'Doubles Stacking & Poaching Lab',
    dateOffset: 2,
    startHour: 10,
    durationMinutes: 90,
    courtId: 'court-1',
    skillTier: 'Clinic',
    host: 'David Reyes',
    price: 32,
    capacity: 6,
    baseEnrolled: 4,
    description: 'Tactical court positioning for tournament pairs, including live point construction and video feedback.',
  },
  {
    id: 'op-night-35',
    title: 'Under-the-Lights 3.5 Open Play',
    dateOffset: 2,
    startHour: 19,
    durationMinutes: 120,
    courtId: 'court-6',
    skillTier: '3.5 Intermediate',
    host: 'Marcus Bell',
    price: 14,
    capacity: 10,
    baseEnrolled: 7,
    description: 'Structured round-robin games designed for consistent 3.5 players looking for competitive evening sets.',
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'Seeing all six courts and hourly prices in one clean grid cut our weekly foursome booking from a group chat marathon to twenty seconds.',
    name: 'Elena Morales',
    role: 'Doubles Captain',
    context: 'Books Courts 1 & 2 twice weekly',
  },
  {
    quote:
      'The covered cedar courts stay cool and completely dry even during passing showers, and the check-in code makes walking straight onto play effortless.',
    name: 'Jordan Takahashi',
    role: '3.5 Ladder Member',
    context: '42 reservations in the past 6 months',
  },
  {
    quote:
      'Open Play shows the exact skill level and open spots before you commit. I joined the Third-Shot clinic and dropped into a great Thursday group right away.',
    name: 'Nadia Kowalski',
    role: 'Club Member since 2024',
    context: 'Regular Thursday clinic attendee',
  },
];

// Deterministic pseudo-random baseline club bookings so the matrix feels genuinely active on load
export function isBaseOccupied(courtId: string, dateStr: string, hour: number): boolean {
  let hash = 0;
  const seed = `${courtId}|${dateStr}|${hour}`;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  const bucket = Math.abs(hash) % 10;
  // Slightly busier during evening peak hours (17–20) and morning peak (8–10)
  const isBusyHour = (hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 20);
  return isBusyHour ? bucket < 4 : bucket < 2;
}
