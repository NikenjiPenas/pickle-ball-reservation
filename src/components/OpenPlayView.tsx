import { CalendarPlus, Check } from 'lucide-react';
import { useState } from 'react';
import { COURTS, OPEN_PLAY_SESSIONS } from '../data/clubData';
import type { OpenPlayRSVP, SkillTier } from '../types';
import { downloadICS, formatReadableDate, formatTimeRange, getSessionDateISO } from '../utils/storage';

interface OpenPlayViewProps {
  rsvps: OpenPlayRSVP[];
  onToggleRSVP: (sessionId: string) => void;
}

type TierFilter = 'All' | SkillTier;

const TIER_FILTERS: TierFilter[] = [
  'All',
  '2.5–3.0 Social',
  '3.5 Intermediate',
  '4.0+ Competitive',
  'Clinic',
];

export function OpenPlayView({ rsvps, onToggleRSVP }: OpenPlayViewProps) {
  const [tierFilter, setTierFilter] = useState<TierFilter>('All');

  const filteredSessions =
    tierFilter === 'All'
      ? OPEN_PLAY_SESSIONS
      : OPEN_PLAY_SESSIONS.filter((s) => s.skillTier === tierFilter);

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 animate-panel-in">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#DCE1DD]">
        <div>
          <p className="text-xs font-medium text-[#4B5651] mb-2">Drop-In Rotations &amp; Coaching</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111815]">
            Open Play &amp; Clinics
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#4B5651] max-w-xl">
            Join skill-matched sessions hosted by club coaches. Match balls and rotating court
            boards are prepared before arrival.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter open play by skill level"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EEF1EE] rounded-lg self-start lg:self-auto"
        >
          {TIER_FILTERS.map((tier) => {
            const active = tierFilter === tier;
            return (
              <button
                key={tier}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTierFilter(tier)}
                className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#111815] shadow-sm'
                    : 'text-[#4B5651] hover:text-[#111815]'
                }`}
              >
                {tier}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 bg-white border border-[#DCE1DD] rounded-lg divide-y divide-[#DCE1DD]">
        {filteredSessions.map((session) => {
          const court = COURTS.find((c) => c.id === session.courtId);
          const iso = getSessionDateISO(session);
          const rsvp = rsvps.find((r) => r.sessionId === session.id);
          const isJoined = Boolean(rsvp);
          const enrolled = session.baseEnrolled + (isJoined ? 1 : 0);
          const spotsLeft = Math.max(0, session.capacity - enrolled);

          return (
            <article
              key={session.id}
              className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-[#F6F7F5]/60 transition-colors"
            >
              <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-12 gap-4 items-start md:items-center">
                <div className="md:col-span-3">
                  <p className="font-mono-num text-sm font-semibold text-[#111815]">
                    {formatReadableDate(iso)}
                  </p>
                  <p className="font-mono-num text-xs text-[#6C7771] mt-0.5">
                    {formatTimeRange(session.startHour, session.durationMinutes)}
                  </p>
                </div>

                <div className="md:col-span-6">
                  <p className="text-xs text-[#6C7771]">
                    {session.skillTier} · {court?.name} · Host: {session.host}
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#111815] mt-0.5">
                    {session.title}
                  </h2>
                  <p className="text-sm text-[#4B5651] leading-relaxed mt-1.5">
                    {session.description}
                  </p>
                </div>

                <div className="md:col-span-3 md:text-right">
                  <p className="font-mono-num text-base font-semibold text-[#111815]">
                    ${session.price}
                    <span className="text-xs font-normal text-[#6C7771]"> / player</span>
                  </p>
                  <p className="font-mono-num text-xs text-[#4B5651] mt-0.5">
                    {spotsLeft} of {session.capacity} spots left
                  </p>
                  <div className="mt-2 w-full md:w-28 md:ml-auto h-1.5 bg-[#EEF1EE] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1B4D3E] transition-transform duration-300"
                      style={{ width: `${Math.min(100, (enrolled / session.capacity) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
                {isJoined && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadICS({
                        title: `PickleReserve — ${session.title}`,
                        description: `${session.skillTier} with ${session.host}. Code: ${rsvp?.code}.`,
                        location: `410 Cedar Ridge Way — ${court?.name ?? ''}`,
                        date: iso,
                        startHour: session.startHour,
                        durationMinutes: session.durationMinutes,
                        filename: `openplay-${session.id}.ics`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-[#111815] bg-white border border-[#DCE1DD] hover:border-[#1B4D3E] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <CalendarPlus size={14} />
                    .ics
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onToggleRSVP(session.id)}
                  className={`inline-flex items-center justify-center gap-1.5 min-w-[132px] px-4 py-2.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isJoined
                      ? 'bg-[#E8F0EC] text-[#1B4D3E] hover:bg-[#DCE7E1]'
                      : 'bg-[#1B4D3E] text-white hover:bg-[#143B2F]'
                  }`}
                >
                  {isJoined ? (
                    <>
                      <Check size={14} />
                      Leave Spot
                    </>
                  ) : (
                    'Reserve Spot'
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
