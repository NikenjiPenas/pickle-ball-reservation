import { OPEN_PLAY_SESSIONS } from '../data/clubData';
import type { OpenPlayRSVP, OpenPlaySession, Reservation } from '../types';

const RESERVATIONS_KEY = 'picklereserve.reservations.v1';
const RSVPS_KEY = 'picklereserve.rsvps.v1';
const SEEDED_KEY = 'picklereserve.seeded.v1';

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getUpcomingDates(days = 14): Array<{
  iso: string;
  dayShort: string;
  dayNum: string;
  monthShort: string;
  fullLabel: string;
  isToday: boolean;
}> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: days }, (_, idx) => {
    const dt = new Date(today);
    dt.setDate(today.getDate() + idx);
    return {
      iso: toISODate(dt),
      dayShort: idx === 0 ? 'Today' : dt.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: String(dt.getDate()),
      monthShort: dt.toLocaleDateString('en-US', { month: 'short' }),
      fullLabel: dt.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
      isToday: idx === 0,
    };
  });
}

export function formatHour(hour: number): string {
  const whole = Math.floor(hour);
  const mins = Math.round((hour - whole) * 60);
  const suffix = whole >= 12 ? 'PM' : 'AM';
  const displayHour = whole % 12 === 0 ? 12 : whole % 12;
  return `${displayHour}:${String(mins).padStart(2, '0')} ${suffix}`;
}

export function formatTimeRange(startHour: number, durationMinutes: number): string {
  const endHour = startHour + durationMinutes / 60;
  return `${formatHour(startHour)} – ${formatHour(endHour)}`;
}

export function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function getSessionDateISO(session: OpenPlaySession): string {
  const dt = new Date();
  dt.setHours(0, 0, 0, 0);
  dt.setDate(dt.getDate() + session.dateOffset);
  return toISODate(dt);
}

export function generateConfirmationCode(prefix = 'PR'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${suffix}`;
}

export function loadReservations(): Reservation[] {
  try {
    const raw = localStorage.getItem(RESERVATIONS_KEY);
    if (raw) {
      return JSON.parse(raw) as Reservation[];
    }
    if (!localStorage.getItem(SEEDED_KEY)) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 5);

      const seeded: Reservation[] = [
        {
          id: 'seed-upcoming-1',
          code: 'PR-4K8M',
          courtId: 'court-3',
          date: toISODate(tomorrow),
          startHour: 18,
          durationMinutes: 60,
          playerName: 'Alex Rivera',
          playerEmail: 'alex.rivera@example.com',
          playerPhone: '(555) 234-8910',
          playerCount: 4,
          addOns: [{ id: 'balls', quantity: 1 }],
          courtSubtotal: 42,
          addOnSubtotal: 10,
          total: 52,
          status: 'confirmed',
          createdAt: new Date().toISOString(),
          notes: 'Doubles warm-up match',
        },
        {
          id: 'seed-past-1',
          code: 'PR-9T2R',
          courtId: 'court-1',
          date: toISODate(pastDate),
          startHour: 9,
          durationMinutes: 90,
          playerName: 'Alex Rivera',
          playerEmail: 'alex.rivera@example.com',
          playerPhone: '(555) 234-8910',
          playerCount: 4,
          addOns: [],
          courtSubtotal: 72,
          addOnSubtotal: 0,
          total: 72,
          status: 'confirmed',
          createdAt: pastDate.toISOString(),
        },
      ];
      localStorage.setItem(SEEDED_KEY, 'true');
      localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(seeded));
      return seeded;
    }
  } catch {
    // Fallback cleanly if storage is unavailable
  }
  return [];
}

export function saveReservations(list: Reservation[]): void {
  try {
    localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadRSVPs(): OpenPlayRSVP[] {
  try {
    const raw = localStorage.getItem(RSVPS_KEY);
    if (raw) {
      return JSON.parse(raw) as OpenPlayRSVP[];
    }
  } catch {
    // Fallback cleanly
  }
  return [];
}

export function saveRSVPs(list: OpenPlayRSVP[]): void {
  try {
    localStorage.setItem(RSVPS_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

export function isSlotCoveredByBooking(
  reservation: Reservation,
  courtId: string,
  dateStr: string,
  hour: number
): boolean {
  if (reservation.status !== 'confirmed') return false;
  if (reservation.courtId !== courtId || reservation.date !== dateStr) return false;
  const endHour = reservation.startHour + reservation.durationMinutes / 60;
  return hour >= reservation.startHour && hour < endHour;
}

export function getOpenPlayAtSlot(
  courtId: string,
  dateStr: string,
  hour: number
): OpenPlaySession | undefined {
  return OPEN_PLAY_SESSIONS.find((session) => {
    if (session.courtId !== courtId) return false;
    if (getSessionDateISO(session) !== dateStr) return false;
    const endHour = session.startHour + session.durationMinutes / 60;
    return hour >= session.startHour && hour < endHour;
  });
}

function padICS(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  return `${y}${m}${d}T${hh}${mm}00Z`;
}

export function downloadICS(params: {
  title: string;
  description: string;
  location: string;
  date: string;
  startHour: number;
  durationMinutes: number;
  filename: string;
}): void {
  const [y, m, d] = params.date.split('-').map(Number);
  const start = new Date(y, m - 1, d, Math.floor(params.startHour), Math.round((params.startHour % 1) * 60), 0);
  const end = new Date(start.getTime() + params.durationMinutes * 60 * 1000);
  const cleanDesc = params.description.replace(/\n/g, '\\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PickleReserve//Court Booking//EN',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@picklereserve.club`,
    `DTSTAMP:${padICS(new Date())}`,
    `DTSTART:${padICS(start)}`,
    `DTEND:${padICS(end)}`,
    `SUMMARY:${params.title}`,
    `DESCRIPTION:${cleanDesc}`,
    `LOCATION:${params.location}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = params.filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
