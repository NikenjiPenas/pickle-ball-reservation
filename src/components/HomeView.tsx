import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CLUB_IMAGES, COURTS, OPEN_PLAY_SESSIONS, TESTIMONIALS } from '../data/clubData';
import type { AppView, OpenPlayRSVP } from '../types';
import { formatReadableDate, formatTimeRange, getSessionDateISO } from '../utils/storage';
import { MediaImage } from './MediaImage';

interface HomeViewProps {
  onNavigate: (view: AppView) => void;
  onReserveCourt: (courtId: string) => void;
  rsvps: OpenPlayRSVP[];
  onToggleRSVP: (sessionId: string) => void;
}

export function HomeView({ onNavigate, onReserveCourt, rsvps, onToggleRSVP }: HomeViewProps) {
  const featuredCourts = [COURTS[0], COURTS[2], COURTS[4]];
  const upcomingOpenPlay = OPEN_PLAY_SESSIONS.slice(0, 3);

  return (
    <div className="animate-panel-in">
      {/* Hero Section: Balanced 2-Column Split */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium text-[#4B5651] mb-4">
                Six Regulation Courts · Open Daily 6:00 AM – 10:00 PM
              </p>
              <h1
                className="font-display font-bold tracking-tight text-[#111815] leading-[1.05]"
                style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.65rem)', textWrap: 'balance' }}
              >
                Reserve your pickleball court in seconds.
              </h1>
              <p className="mt-5 text-base text-[#4B5651] leading-relaxed max-w-md">
                Check live hourly openings across climate-controlled indoor, covered cedar pavilion,
                and lit outdoor courts. Lock your slot, add paddles, and walk straight to the net.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[#DCE1DD]">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('reserve')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Check Court Availability
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('courts')}
                  className="inline-flex items-center gap-1.5 px-2 py-3 text-sm font-semibold text-[#111815] hover:text-[#1B4D3E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Courts
                  <ArrowUpRight size={15} />
                </button>
              </div>
              <p className="mt-3 text-xs text-[#6C7771]">
                Instant digital check-in pass · Free cancellation up to 4 hours prior
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[300px] sm:min-h-[420px] lg:min-h-[460px] rounded-lg overflow-hidden bg-[#E8F0EC]">
            <MediaImage
              src={CLUB_IMAGES.hero}
              alt="Players competing inside the sunlit covered cedar pickleball pavilion on forest green courts"
              className="w-full h-full lg:h-full object-cover"
              fallbackLabel="PickleReserve Pavilion Courts"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#111815]/75 via-[#111815]/15 to-transparent"
            />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 text-white">
              <div>
                <p className="text-xs font-medium text-white/80">Cedar Ridge Pavilion</p>
                <p className="font-display text-lg sm:text-xl font-semibold mt-0.5">
                  Pro Cushion Acrylic · Glare-Free Play
                </p>
              </div>
              <p className="font-mono-num text-xs text-white/90">
                From $28 / hour · Courts 1–6
              </p>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quick Facts Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border-y border-[#DCE1DD] divide-y lg:divide-y-0 lg:divide-x divide-[#DCE1DD]">
          <div className="py-5 pr-4 lg:pr-6">
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#111815] tabular-nums">
              6
            </p>
            <p className="mt-1 text-xs text-[#4B5651]">USAPA Regulation Courts</p>
          </div>
          <div className="py-5 pl-4 lg:px-6">
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#111815] tabular-nums">
              $28–$48
            </p>
            <p className="mt-1 text-xs text-[#4B5651]">Hourly Rate · Off-Peak to Peak</p>
          </div>
          <div className="py-5 pr-4 lg:px-6">
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#111815] tabular-nums">
              14 Days
            </p>
            <p className="mt-1 text-xs text-[#4B5651]">Advance Booking Window</p>
          </div>
          <div className="py-5 pl-4 lg:pl-6">
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#111815] tabular-nums">
              6 AM – 10 PM
            </p>
            <p className="mt-1 text-xs text-[#4B5651]">Daily Lit &amp; Indoor Hours</p>
          </div>
        </div>
      </section>

      {/* Court Environments Showcase */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium text-[#4B5651] mb-2">01. Three Playing Environments</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111815]">
              Pick the surface and setting that fits your game
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('courts')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4D3E] hover:text-[#143B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Compare All 6 Courts
            <ArrowRight size={15} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredCourts.map((court) => (
            <article
              key={court.id}
              className="group bg-white border border-[#DCE1DD] rounded-lg overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#E8F0EC]">
                <MediaImage
                  src={court.image}
                  alt={court.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  fallbackLabel={court.name}
                />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <p className="text-xs text-[#6C7771]">
                  {court.environmentLabel} · Court {court.number}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#111815] mt-1.5">
                  {court.name}
                </h3>
                <p className="text-sm text-[#4B5651] leading-relaxed mt-2 flex-1">
                  {court.description}
                </p>
                <div className="mt-5 pt-4 border-t border-[#DCE1DD] flex items-center justify-between gap-3">
                  <span className="font-mono-num text-sm font-medium text-[#111815]">
                    ${court.rateOffPeak}–${court.ratePeak} / hr
                  </span>
                  <button
                    type="button"
                    onClick={() => onReserveCourt(court.id)}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#1B4D3E] hover:text-[#143B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Reserve
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Open Play Schedule Preview */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 border-t border-[#DCE1DD]">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#4B5651] mb-2">02. Hosted Open Play &amp; Clinics</p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#111815]">
              Drop in without coordinating a foursome
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('open-play')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4D3E] hover:text-[#143B2F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Full Schedule
            <ArrowRight size={15} />
          </button>
        </div>

        <div className="bg-white border border-[#DCE1DD] rounded-lg divide-y divide-[#DCE1DD]">
          {upcomingOpenPlay.map((session) => {
            const court = COURTS.find((c) => c.id === session.courtId);
            const isJoined = rsvps.some((r) => r.sessionId === session.id);
            const spotsTaken = session.baseEnrolled + (isJoined ? 1 : 0);
            const spotsLeft = Math.max(0, session.capacity - spotsTaken);
            const iso = getSessionDateISO(session);

            return (
              <div
                key={session.id}
                className="p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#F6F7F5]/60 transition-colors"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 flex-1 items-center">
                  <div className="sm:col-span-3">
                    <p className="font-mono-num text-xs font-medium text-[#111815]">
                      {formatReadableDate(iso)}
                    </p>
                    <p className="font-mono-num text-xs text-[#6C7771] mt-0.5">
                      {formatTimeRange(session.startHour, session.durationMinutes)}
                    </p>
                  </div>
                  <div className="sm:col-span-6">
                    <h3 className="font-display text-base font-semibold text-[#111815]">
                      {session.title}
                    </h3>
                    <p className="text-xs text-[#4B5651] mt-0.5">
                      {session.skillTier} · {court?.name} · Host: {session.host}
                    </p>
                  </div>
                  <div className="sm:col-span-3 sm:text-right">
                    <p className="font-mono-num text-sm font-medium text-[#111815]">
                      ${session.price} / player
                    </p>
                    <p className="font-mono-num text-xs text-[#6C7771] mt-0.5">
                      {spotsLeft} of {session.capacity} spots left
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleRSVP(session.id)}
                  className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isJoined
                      ? 'bg-[#E8F0EC] text-[#1B4D3E] hover:bg-[#DCE7E1]'
                      : 'bg-[#1B4D3E] text-white hover:bg-[#143B2F]'
                  }`}
                >
                  {isJoined ? 'Spot Reserved' : 'Join Session'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Equipment & Rentals Feature Split */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 border-t border-[#DCE1DD]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 aspect-[4/3] rounded-lg overflow-hidden bg-[#E8F0EC]">
            <MediaImage
              src={CLUB_IMAGES.gear}
              alt="Two matte black carbon fiber pickleball paddles with optic lime ball and folded white towel on a travertine court bench"
              className="w-full h-full object-cover"
              fallbackLabel="Court Gear & Rentals"
            />
          </div>
          <div className="lg:col-span-6 lg:pl-4">
            <p className="text-xs font-medium text-[#4B5651] mb-2">03. Ready Before You Arrive</p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111815]"
              style={{ textWrap: 'balance' }}
            >
              Add paddles, fresh match balls, or a ball hopper to any booking
            </h2>
            <p className="mt-4 text-base text-[#4B5651] leading-relaxed max-w-lg">
              Reserve sanitized T700 carbon paddles, canisters of tournament seamless balls, or a
              50-ball practice hopper during checkout. Gear waits courtside under your reservation
              code when you check in.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4 pt-6 border-t border-[#DCE1DD] max-w-md">
              <div>
                <p className="font-mono-num text-sm font-semibold text-[#111815]">$6 / paddle</p>
                <p className="text-xs text-[#6C7771] mt-0.5">Carbon Demo Paddle</p>
              </div>
              <div>
                <p className="font-mono-num text-sm font-semibold text-[#111815]">$8 / session</p>
                <p className="text-xs text-[#6C7771] mt-0.5">50-Ball Drill Hopper</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reserve')}
              className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start a Booking
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {/* Member Proof / Testimonials */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 border-t border-[#DCE1DD]">
        <div className="mb-10">
          <p className="text-xs font-medium text-[#4B5651] mb-2">Player Feedback</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111815]">
            Built for weekly regulars and first-time guests
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.name}
              className="flex flex-col justify-between pt-5 border-t border-[#DCE1DD]"
            >
              <p className="text-sm text-[#111815] leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
              <footer className="mt-5">
                <p className="text-sm font-semibold text-[#111815]">{item.name}</p>
                <p className="text-xs text-[#6C7771]">
                  {item.role} · {item.context}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    </div>
  );
}
