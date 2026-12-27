export type AppView = 'home' | 'courts' | 'reserve' | 'open-play' | 'bookings';

export type CourtEnvironment = 'indoor' | 'covered' | 'outdoor';

export interface Court {
  id: string;
  number: number;
  name: string;
  environment: CourtEnvironment;
  environmentLabel: string;
  surface: string;
  lighting: string;
  ceilingHeight?: string;
  isChampionship?: boolean;
  rateOffPeak: number;
  ratePeak: number;
  capacity: string;
  image: string;
  description: string;
  features: string[];
}

export interface AddOn {
  id: string;
  name: string;
  description: string;
  price: number;
  unitLabel: string;
}

export interface Reservation {
  id: string;
  code: string;
  courtId: string;
  date: string; // YYYY-MM-DD
  startHour: number; // e.g., 14 for 2:00 PM (supports .5 increments? Using integer hours for crisp grid; duration 60/90/120 handled smoothly)
  durationMinutes: 60 | 90 | 120;
  playerName: string;
  playerEmail: string;
  playerPhone: string;
  playerCount: 2 | 4;
  addOns: Array<{ id: string; quantity: number }>;
  courtSubtotal: number;
  addOnSubtotal: number;
  total: number;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
  notes?: string;
}

export type SkillTier = '2.5–3.0 Social' | '3.5 Intermediate' | '4.0+ Competitive' | 'Clinic';

export interface OpenPlaySession {
  id: string;
  title: string;
  dateOffset: number; // days from today
  startHour: number;
  durationMinutes: number;
  courtId: string;
  skillTier: SkillTier;
  host: string;
  price: number;
  capacity: number;
  baseEnrolled: number;
  description: string;
}

export interface OpenPlayRSVP {
  sessionId: string;
  date: string;
  code: string;
  playerName: string;
  createdAt: string;
}
