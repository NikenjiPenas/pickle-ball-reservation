import { CalendarPlus, QrCode } from 'lucide-react';
import { useState } from 'react';
import { ADD_ONS, COURTS, OPEN_PLAY_SESSIONS } from '../data/clubData';
import type { AppView, OpenPlayRSVP, Reservation } from '../types';
import { downloadICS, formatReadableDate, formatTimeRange, toISODate } from '../utils/storage';

interface BookingsViewProps {
  reservations: Reservation[];
  rsvps: OpenPlayRSVP[];
  onCancelReservation: (id: string) => void;
  onLeaveRSVP: (sessionId: string) => void;
  onOpenPass: (reservation: Reservation) => void;
  onNavigate: (view: AppView) => void;
}

type BookingTab = 'upcoming' | 'open-play' | 'history';

export function BookingsView({
  reservations,
  rsvps,
  onCancelReservation,
  onLeaveRSVP,
  onOpenPass,
  onNavigate,
}: BookingsViewProps) {
  const [tab, setTab] = useState<BookingTab>('upcoming');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const todayISO = toISODate(new Date());

  const upcomingReservations = reservations
    .filter((r) => r.status === 'confirmed' && r.date >= todayISO)
    .sort((a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour);

  const historyReservations = reservations
    .filter((r) => r.status === 'cancelled' || r.date < todayISO)
    .sort((a, b) => b.date.localeCompare(a.date));

  const joinedSessions = rsvps
    .map((rsvp) => {
      const session = OPEN_PLAY_SESSIONS.find((s) => s.id === rsvp.sessionId);
      return session ? { rsvp, session } : null;
    })
    .filter((entry): entry is { rsvp: OpenPlayRSVP; session: (typeof OPEN_PLAY_SESSIONS)[number] } =>
      Boolean(entry)
    );

  const handleDownloadICS = (booking: Reservation) => {
    const court = COURTS.find((c) => c.id === booking.courtId);
    downloadICS({
      title: `Pickleball — ${court?.name ?? 'Court'} (${booking.code})`,
      description: `PickleReserve confirmation ${booking.code}. Total: $${booking.total}.`,
      location: `410 Cedar Ridge Way — ${court?.name ?? ''}`,
      date: booking.date,
      startHour: booking.startHour,
      durationMinutes: booking.durationMinutes,
      filename: `picklereserve-${booking.code.toLowerCase()}.ics`,
    });
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 animate-panel-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#DCE1DD]">
        <div>
          <p className="text-xs font-medium text-[#4B5651] mb-2">Reservation Manager</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111815]">
            My Bookings
          </h1>
          <p className="mt-2 text-sm text-[#4B5651]">
            Access check-in passes, add court times to your calendar, or cancel up to 4 hours before
            start.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Booking sections"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EEF1EE] rounded-lg self-start md:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'upcoming'}
            onClick={() => setTab('upcoming')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'upcoming'
                ? 'bg-white text-[#111815] shadow-sm'
                : 'text-[#4B5651] hover:text-[#111815]'
            }`}
          >
            Upcoming ({upcomingReservations.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'open-play'}
            onClick={() => setTab('open-play')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'open-play'
                ? 'bg-white text-[#111815] shadow-sm'
                : 'text-[#4B5651] hover:text-[#111815]'
            }`}
          >
            Open Play ({joinedSessions.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'history'}
            onClick={() => setTab('history')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'history'
                ? 'bg-white text-[#111815] shadow-sm'
                : 'text-[#4B5651] hover:text-[#111815]'
            }`}
          >
            Past &amp; Cancelled ({historyReservations.length})
          </button>
        </div>
      </div>

      {/* Upcoming Court Bookings */}
      {tab === 'upcoming' && (
        <div className="mt-8">
          {upcomingReservations.length === 0 ? (
            <div className="bg-white border border-[#DCE1DD] rounded-lg p-12 text-center">
              <h2 className="font-display text-xl font-bold text-[#111815]">
                No upcoming court reservations
              </h2>
              <p className="mt-2 text-sm text-[#4B5651] max-w-md mx-auto">
                Reserve an indoor, covered, or outdoor lit court to receive an instant digital
                check-in pass.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('reserve')}
                className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-md transition-colors cursor-pointer"
              >
                Book a Court
              </button>
            </div>
          ) : (
            <div className="bg-white border border-[#DCE1DD] rounded-lg divide-y divide-[#DCE1DD]">
              {upcomingReservations.map((booking) => {
                const court = COURTS.find((c) => c.id === booking.courtId);
                const confirming = confirmCancelId === booking.id;

                return (
                  <article
                    key={booking.id}
                    className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 flex-1 items-start sm:items-center">
                      <div className="sm:col-span-3">
                        <p className="font-mono-num text-sm font-semibold text-[#111815]">
                          {formatReadableDate(booking.date)}
                        </p>
                        <p className="font-mono-num text-xs text-[#6C7771] mt-0.5">
                          {formatTimeRange(booking.startHour, booking.durationMinutes)}
                        </p>
                      </div>

                      <div className="sm:col-span-6">
                        <p className="text-xs text-[#6C7771]">
                          Code: <span className="font-mono-num text-[#111815] font-medium">{booking.code}</span> · Confirmed · {court?.environmentLabel}
                        </p>
                        <h2 className="font-display text-lg font-bold text-[#111815] mt-0.5">
                          {court?.name ?? 'Court'}
                        </h2>
                        <p className="text-xs text-[#4B5651] mt-1">
                          {booking.playerName} · {booking.playerCount} players
                          {booking.addOns.length > 0
                            ? ` · ${booking.addOns
                                .map((item) => {
                                  const meta = ADD_ONS.find((a) => a.id === item.id);
                                  return `${item.quantity}x ${meta?.name ?? item.id}`;
                                })
                                .join(', ')}`
                            : ''}
                        </p>
                      </div>

                      <div className="sm:col-span-3 sm:text-right">
                        <p className="font-mono-num text-base font-bold text-[#111815]">
                          ${booking.total}
                        </p>
                        <p className="text-xs text-[#6C7771]">{booking.durationMinutes} min</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      {confirming ? (
                        <div className="flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1.5 rounded-md">
                          <span className="text-xs font-medium text-red-900">Cancel booking?</span>
                          <button
                            type="button"
                            onClick={() => {
                              onCancelReservation(booking.id);
                              setConfirmCancelId(null);
                            }}
                            className="px-2.5 py-1 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-red-800 rounded cursor-pointer"
                          >
                            Yes, cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="px-2 py-1 text-xs font-medium text-[#4B5651] hover:text-[#111815] cursor-pointer"
                          >
                            Keep
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onOpenPass(booking)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <QrCode size={14} />
                            View Pass
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadICS(booking)}
                            aria-label="Download calendar invite"
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#111815] bg-white border border-[#DCE1DD] hover:border-[#1B4D3E] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <CalendarPlus size={14} />
                            .ics
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(booking.id)}
                            className="px-3 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-red-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Open Play RSVPs */}
      {tab === 'open-play' && (
        <div className="mt-8">
          {joinedSessions.length === 0 ? (
            <div className="bg-white border border-[#DCE1DD] rounded-lg p-12 text-center">
              <h2 className="font-display text-xl font-bold text-[#111815]">
                No open play spots reserved
              </h2>
              <p className="mt-2 text-sm text-[#4B5651] max-w-md mx-auto">
                Browse skill-matched drop-in sessions and small-group clinics to grab your next spot.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('open-play')}
                className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-md transition-colors cursor-pointer"
              >
                Browse Open Play
              </button>
            </div>
          ) : (
            <div className="bg-white border border-[#DCE1DD] rounded-lg divide-y divide-[#DCE1DD]">
              {joinedSessions.map(({ rsvp, session }) => {
                const court = COURTS.find((c) => c.id === session.courtId);
                return (
                  <article
                    key={rsvp.sessionId}
                    className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs text-[#6C7771]">
                        Code: <span className="font-mono-num text-[#111815] font-medium">{rsvp.code}</span> · {formatReadableDate(rsvp.date)} · {formatTimeRange(session.startHour, session.durationMinutes)}
                      </p>
                      <h2 className="font-display text-lg font-bold text-[#111815] mt-0.5">
                        {session.title}
                      </h2>
                      <p className="text-xs text-[#4B5651] mt-1">
                        {session.skillTier} · {court?.name} · Host: {session.host}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono-num text-sm font-semibold text-[#111815]">
                        ${session.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => onLeaveRSVP(session.id)}
                        className="px-3.5 py-2 text-xs font-semibold text-[#B91C1C] border border-[#DCE1DD] hover:border-red-200 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                      >
                        Leave Spot
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* History */}
      {tab === 'history' && (
        <div className="mt-8">
          {historyReservations.length === 0 ? (
            <div className="bg-white border border-[#DCE1DD] rounded-lg p-12 text-center">
              <p className="text-sm text-[#4B5651]">No past or cancelled reservations yet.</p>
            </div>
          ) : (
            <div className="bg-white border border-[#DCE1DD] rounded-lg divide-y divide-[#DCE1DD]">
              {historyReservations.map((booking) => {
                const court = COURTS.find((c) => c.id === booking.courtId);
                return (
                  <article
                    key={booking.id}
                    className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <p className="text-xs text-[#6C7771]">
                        <span className="font-mono-num">{booking.code}</span> ·{' '}
                        {booking.status === 'cancelled' ? 'Cancelled' : 'Completed'} ·{' '}
                        {formatReadableDate(booking.date)}
                      </p>
                      <h2 className="font-display text-base font-semibold text-[#111815] mt-0.5">
                        {court?.name ?? 'Court'}
                      </h2>
                      <p className="font-mono-num text-xs text-[#4B5651] mt-0.5">
                        {formatTimeRange(booking.startHour, booking.durationMinutes)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="font-mono-num text-sm text-[#4B5651]">
                        ${booking.total}
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate('reserve')}
                        className="text-xs font-semibold text-[#1B4D3E] hover:text-[#143B2F] cursor-pointer"
                      >
                        Book Again
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
