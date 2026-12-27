import { CalendarPlus, Check, Minus, Plus, QrCode, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ADD_ONS, COURTS, OPERATING_HOURS, getHourlyRate, isBaseOccupied } from '../data/clubData';
import type { AppView, CourtEnvironment, Reservation } from '../types';
import {
  downloadICS,
  formatHour,
  formatReadableDate,
  formatTimeRange,
  generateConfirmationCode,
  getOpenPlayAtSlot,
  getUpcomingDates,
  isSlotCoveredByBooking,
} from '../utils/storage';
import { MediaImage } from './MediaImage';

interface ReserveViewProps {
  reservations: Reservation[];
  initialCourtId?: string | null;
  onCreateReservation: (reservation: Reservation) => void;
  onNavigate: (view: AppView) => void;
  onOpenPass: (reservation: Reservation) => void;
}

type DurationOption = 60 | 90 | 120;

export function ReserveView({
  reservations,
  initialCourtId,
  onCreateReservation,
  onNavigate,
  onOpenPass,
}: ReserveViewProps) {
  const dates = useMemo(() => getUpcomingDates(14), []);
  const [selectedDate, setSelectedDate] = useState<string>(dates[0].iso);
  const [envFilter, setEnvFilter] = useState<'all' | CourtEnvironment>('all');
  const [duration, setDuration] = useState<DurationOption>(60);

  const [selectedSlot, setSelectedSlot] = useState<{ courtId: string; startHour: number } | null>(
    () => {
      if (initialCourtId) {
        return null;
      }
      return null;
    }
  );
  const [focusedCourtId, setFocusedCourtId] = useState<string | null>(initialCourtId ?? null);

  const [addOnQty, setAddOnQty] = useState<Record<string, number>>({});
  const [playerCount, setPlayerCount] = useState<2 | 4>(4);
  const [playerName, setPlayerName] = useState('');
  const [playerEmail, setPlayerEmail] = useState('');
  const [playerPhone, setPlayerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Reservation | null>(null);
  const [slotWarning, setSlotWarning] = useState<string | null>(null);

  const now = new Date();
  const currentHourFloat = now.getHours() + now.getMinutes() / 60;
  const todayISO = dates[0].iso;

  const visibleCourts = useMemo(() => {
    if (envFilter === 'all') return COURTS;
    return COURTS.filter((c) => c.environment === envFilter);
  }, [envFilter]);

  const checkHourState = (courtId: string, dateStr: string, hour: number) => {
    if (dateStr === todayISO && hour <= Math.floor(currentHourFloat)) {
      return { kind: 'past' as const };
    }
    const userBooking = reservations.find((r) => isSlotCoveredByBooking(r, courtId, dateStr, hour));
    if (userBooking) {
      return { kind: 'user' as const, booking: userBooking };
    }
    const openPlay = getOpenPlayAtSlot(courtId, dateStr, hour);
    if (openPlay) {
      return { kind: 'open-play' as const, session: openPlay };
    }
    if (isBaseOccupied(courtId, dateStr, hour)) {
      return { kind: 'booked' as const };
    }
    return { kind: 'available' as const };
  };

  const canBookRange = (courtId: string, dateStr: string, startHour: number, mins: DurationOption) => {
    const endHour = startHour + mins / 60;
    if (endHour > 22) {
      return { ok: false, reason: 'Club closes at 10:00 PM. Choose an earlier start or shorter duration.' };
    }
    const hoursNeeded = Math.ceil(mins / 60);
    for (let i = 0; i < hoursNeeded; i += 1) {
      const state = checkHourState(courtId, dateStr, startHour + i);
      if (state.kind !== 'available') {
        return {
          ok: false,
          reason: `The full ${mins}-minute window isn't open at ${formatHour(startHour)}. Try 60 minutes or another court.`,
        };
      }
    }
    return { ok: true, reason: null };
  };

  const handleSlotClick = (courtId: string, hour: number) => {
    setConfirmedBooking(null);
    setSlotWarning(null);
    setFormError(null);

    const state = checkHourState(courtId, selectedDate, hour);
    if (state.kind === 'open-play') {
      onNavigate('open-play');
      return;
    }
    if (state.kind === 'user') {
      onOpenPass(state.booking);
      return;
    }
    if (state.kind !== 'available') return;

    const validation = canBookRange(courtId, selectedDate, hour, duration);
    if (!validation.ok) {
      setSlotWarning(validation.reason);
      return;
    }

    if (selectedSlot && selectedSlot.courtId === courtId && selectedSlot.startHour === hour) {
      setSelectedSlot(null);
    } else {
      setSelectedSlot({ courtId, startHour: hour });
      setFocusedCourtId(null);
    }
  };

  const handleDurationChange = (nextDuration: DurationOption) => {
    setDuration(nextDuration);
    setSlotWarning(null);
    if (selectedSlot) {
      const check = canBookRange(selectedSlot.courtId, selectedDate, selectedSlot.startHour, nextDuration);
      if (!check.ok) {
        setSelectedSlot(null);
        setSlotWarning(check.reason);
      }
    }
  };

  const handleDateChange = (nextDate: string) => {
    setSelectedDate(nextDate);
    setSelectedSlot(null);
    setSlotWarning(null);
    setConfirmedBooking(null);
  };

  const selectedCourt = selectedSlot
    ? COURTS.find((c) => c.id === selectedSlot.courtId) ?? null
    : null;

  const isHourInSelection = (courtId: string, hour: number) => {
    if (!selectedSlot || selectedSlot.courtId !== courtId) return false;
    const endHour = selectedSlot.startHour + duration / 60;
    return hour >= selectedSlot.startHour && hour < endHour;
  };

  const pricing = useMemo(() => {
    if (!selectedCourt || !selectedSlot) {
      return { courtSubtotal: 0, addOnSubtotal: 0, total: 0, perPlayer: 0 };
    }
    const baseRate = getHourlyRate(selectedCourt, selectedSlot.startHour, selectedDate);
    const courtSubtotal = Math.round(baseRate * (duration / 60));
    const addOnSubtotal = ADD_ONS.reduce((sum, item) => {
      return sum + (addOnQty[item.id] ?? 0) * item.price;
    }, 0);
    const total = courtSubtotal + addOnSubtotal;
    return {
      courtSubtotal,
      addOnSubtotal,
      total,
      perPlayer: +(total / playerCount).toFixed(2),
    };
  }, [selectedCourt, selectedSlot, selectedDate, duration, addOnQty, playerCount]);

  const updateAddOn = (id: string, delta: number) => {
    setAddOnQty((prev) => {
      const next = Math.max(0, Math.min(4, (prev[id] ?? 0) + delta));
      return { ...prev, [id]: next };
    });
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot || !selectedCourt) {
      setFormError('Select an open time slot on the court schedule first.');
      return;
    }
    const trimmedName = playerName.trim();
    const trimmedEmail = playerEmail.trim();
    const trimmedPhone = playerPhone.trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter the primary player name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address for your confirmation pass.');
      return;
    }
    if (trimmedPhone.replace(/\D/g, '').length < 7) {
      setFormError('Please enter a valid phone number in case of court updates.');
      return;
    }

    const finalCheck = canBookRange(
      selectedSlot.courtId,
      selectedDate,
      selectedSlot.startHour,
      duration
    );
    if (!finalCheck.ok) {
      setFormError(finalCheck.reason || 'That slot is no longer available.');
      return;
    }

    const addOnsList = Object.entries(addOnQty)
      .filter(([, qty]) => qty > 0)
      .map(([id, quantity]) => ({ id, quantity }));

    const booking: Reservation = {
      id: `res-${Date.now()}`,
      code: generateConfirmationCode('PR'),
      courtId: selectedCourt.id,
      date: selectedDate,
      startHour: selectedSlot.startHour,
      durationMinutes: duration,
      playerName: trimmedName,
      playerEmail: trimmedEmail,
      playerPhone: trimmedPhone,
      playerCount,
      addOns: addOnsList,
      courtSubtotal: pricing.courtSubtotal,
      addOnSubtotal: pricing.addOnSubtotal,
      total: pricing.total,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      notes: notes.trim() || undefined,
    };

    onCreateReservation(booking);
    setConfirmedBooking(booking);
    setSelectedSlot(null);
    setAddOnQty({});
    setNotes('');
    setFormError(null);
  };

  const handleExportConfirmedICS = (booking: Reservation) => {
    const court = COURTS.find((c) => c.id === booking.courtId);
    downloadICS({
      title: `Pickleball — ${court?.name ?? 'Court'} (${booking.code})`,
      description: `PickleReserve confirmation ${booking.code} for ${booking.playerName}. Total: $${booking.total}.`,
      location: `410 Cedar Ridge Way — ${court?.name ?? ''}`,
      date: booking.date,
      startHour: booking.startHour,
      durationMinutes: booking.durationMinutes,
      filename: `picklereserve-${booking.code.toLowerCase()}.ics`,
    });
  };

  const selectedDateMeta = dates.find((d) => d.iso === selectedDate) ?? dates[0];

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 animate-panel-in">
      {/* Page Heading */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DCE1DD]">
        <div>
          <p className="text-xs font-medium text-[#4B5651] mb-1.5">Live Court Schedule</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111815]">
            Reserve a Court
          </h1>
          <p className="mt-1.5 text-sm text-[#4B5651]">
            Choose a date, pick your session length, and click any open hour to lock your court.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#4B5651]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs border border-[#C3CCC6] bg-white" aria-hidden="true" />
            Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-[#1B4D3E]" aria-hidden="true" />
            Selected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs border border-[#DCE1DD] slot-reserved-pattern" aria-hidden="true" />
            Booked
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs border border-[#1B4D3E]/40 bg-[#E8F0EC]" aria-hidden="true" />
            Open Play / Yours
          </span>
        </div>
      </div>

      {/* Date Strip */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-2.5">
          <p className="text-xs font-semibold text-[#111815]">
            {selectedDateMeta.fullLabel}
          </p>
          <p className="text-xs text-[#6C7771]">Showing next 14 days</p>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {dates.map((d) => {
            const active = d.iso === selectedDate;
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => handleDateChange(d.iso)}
                className={`min-w-[68px] py-2.5 px-3 rounded-md border text-center transition-colors shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1B4D3E] border-[#1B4D3E] text-white'
                    : 'bg-white border-[#DCE1DD] text-[#111815] hover:border-[#1B4D3E]/60'
                }`}
              >
                <span className={`block text-[11px] font-medium ${active ? 'text-white/80' : 'text-[#6C7771]'}`}>
                  {d.dayShort}
                </span>
                <span className="block font-mono-num text-sm font-semibold mt-0.5">
                  {d.monthShort} {d.dayNum}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Toolbar: Environment Filter & Session Length */}
      <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#DCE1DD]">
        <div
          role="tablist"
          aria-label="Filter courts by type"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EEF1EE] rounded-lg self-start"
        >
          {[
            { id: 'all' as const, label: 'All Courts' },
            { id: 'indoor' as const, label: 'Indoor AC' },
            { id: 'covered' as const, label: 'Covered' },
            { id: 'outdoor' as const, label: 'Outdoor Lit' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={envFilter === opt.id}
              onClick={() => setEnvFilter(opt.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                envFilter === opt.id
                  ? 'bg-white text-[#111815] shadow-sm'
                  : 'text-[#4B5651] hover:text-[#111815]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[#4B5651] whitespace-nowrap">Duration</span>
          <div className="inline-flex items-center gap-1 p-1 bg-[#EEF1EE] rounded-lg">
            {([60, 90, 120] as DurationOption[]).map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => handleDurationChange(mins)}
                className={`px-3 py-1.5 font-mono-num text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  duration === mins
                    ? 'bg-white text-[#111815] shadow-sm'
                    : 'text-[#4B5651] hover:text-[#111815]'
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>
        </div>
      </div>

      {slotWarning && (
        <div
          role="alert"
          className="mt-4 px-4 py-3 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-4"
        >
          <span>{slotWarning}</span>
          <button
            type="button"
            onClick={() => setSlotWarning(null)}
            aria-label="Dismiss notice"
            className="text-amber-800 hover:text-amber-950 cursor-pointer shrink-0"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Main Split: Availability Matrix + Sticky Checkout Rail */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Matrix */}
        <div className="lg:col-span-8 bg-white border border-[#DCE1DD] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left min-w-[640px]">
              <thead>
                <tr className="border-b border-[#DCE1DD] bg-[#F6F7F5]">
                  <th className="sticky left-0 z-10 bg-[#F6F7F5] py-3.5 px-3 text-[11px] font-semibold text-[#4B5651] border-r border-[#DCE1DD] w-[88px]">
                    Time
                  </th>
                  {visibleCourts.map((court) => {
                    const isFocused = focusedCourtId === court.id;
                    return (
                      <th
                        key={court.id}
                        className={`py-3 px-2.5 border-r last:border-r-0 border-[#DCE1DD] min-w-[116px] ${
                          isFocused ? 'bg-[#E8F0EC]' : ''
                        }`}
                      >
                        <p className="font-display text-xs font-semibold text-[#111815] whitespace-nowrap">
                          Court {court.number}
                        </p>
                        <p className="text-[11px] font-normal text-[#6C7771] whitespace-nowrap">
                          {court.environmentLabel}
                        </p>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE1DD]">
                {OPERATING_HOURS.map((hour) => (
                  <tr key={hour}>
                    <td className="sticky left-0 z-10 bg-white py-2 px-3 border-r border-[#DCE1DD] font-mono-num text-[11px] font-medium text-[#4B5651] whitespace-nowrap">
                      {formatHour(hour)}
                    </td>
                    {visibleCourts.map((court) => {
                      const state = checkHourState(court.id, selectedDate, hour);
                      const isSelected = isHourInSelection(court.id, hour);
                      const rate = getHourlyRate(court, hour, selectedDate);
                      const isFocused = focusedCourtId === court.id;

                      if (isSelected) {
                        return (
                          <td key={court.id} className="p-1 border-r last:border-r-0 border-[#DCE1DD]">
                            <button
                              type="button"
                              onClick={() => handleSlotClick(court.id, hour)}
                              className="w-full h-11 rounded bg-[#1B4D3E] text-white flex flex-col items-center justify-center leading-tight cursor-pointer transition-colors hover:bg-[#143B2F]"
                            >
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold">
                                <Check size={11} />
                                Selected
                              </span>
                              <span className="font-mono-num text-[10px] text-white/80">
                                {formatHour(selectedSlot!.startHour)}
                              </span>
                            </button>
                          </td>
                        );
                      }

                      if (state.kind === 'past') {
                        return (
                          <td key={court.id} className="p-1 border-r last:border-r-0 border-[#DCE1DD] bg-[#F6F7F5]">
                            <div className="w-full h-11 rounded flex items-center justify-center text-[11px] text-[#8E9893]">
                              Closed
                            </div>
                          </td>
                        );
                      }

                      if (state.kind === 'booked') {
                        return (
                          <td key={court.id} className="p-1 border-r last:border-r-0 border-[#DCE1DD]">
                            <div
                              className="w-full h-11 rounded slot-reserved-pattern border border-[#E5E9E6] flex items-center justify-center text-[11px] text-[#6C7771]"
                              aria-label={`Court ${court.number} at ${formatHour(hour)} is booked`}
                            >
                              Booked
                            </div>
                          </td>
                        );
                      }

                      if (state.kind === 'user') {
                        return (
                          <td key={court.id} className="p-1 border-r last:border-r-0 border-[#DCE1DD]">
                            <button
                              type="button"
                              onClick={() => onOpenPass(state.booking)}
                              className="w-full h-11 rounded bg-[#E8F0EC] border border-[#1B4D3E]/30 text-[#1B4D3E] flex flex-col items-center justify-center leading-tight hover:bg-[#DCE7E1] transition-colors cursor-pointer"
                            >
                              <span className="text-[11px] font-semibold">Your Hold</span>
                              <span className="font-mono-num text-[10px]">{state.booking.code}</span>
                            </button>
                          </td>
                        );
                      }

                      if (state.kind === 'open-play') {
                        return (
                          <td key={court.id} className="p-1 border-r last:border-r-0 border-[#DCE1DD]">
                            <button
                              type="button"
                              onClick={() => onNavigate('open-play')}
                              className="w-full h-11 rounded bg-[#E8F0EC]/70 border border-[#C3CCC6] text-[#111815] flex flex-col items-center justify-center leading-tight hover:bg-[#E8F0EC] transition-colors cursor-pointer"
                            >
                              <span className="text-[10px] font-semibold text-[#1B4D3E]">Open Play</span>
                              <span className="text-[10px] text-[#4B5651] truncate max-w-[96px]">
                                ${state.session.price} drop-in
                              </span>
                            </button>
                          </td>
                        );
                      }

                      return (
                        <td
                          key={court.id}
                          className={`p-1 border-r last:border-r-0 border-[#DCE1DD] ${
                            isFocused ? 'bg-[#E8F0EC]/35' : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleSlotClick(court.id, hour)}
                            className="w-full h-11 rounded bg-white border border-transparent hover:border-[#1B4D3E] hover:bg-[#E8F0EC]/60 flex flex-col items-center justify-center leading-tight transition-colors cursor-pointer group"
                          >
                            <span className="font-mono-num text-[12px] font-medium text-[#111815] group-hover:text-[#1B4D3E]">
                              ${rate}
                            </span>
                            <span className="text-[10px] text-[#6C7771] group-hover:text-[#1B4D3E]">
                              Open
                            </span>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sticky Checkout & Confirmation Rail */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          {confirmedBooking ? (
            <div className="bg-white border border-[#1B4D3E] rounded-lg p-6 animate-panel-in">
              <div className="flex items-center gap-2 text-[#1B4D3E] text-xs font-semibold mb-2">
                <Check size={15} />
                Reservation Confirmed
              </div>
              <h2 className="font-display text-2xl font-bold text-[#111815]">
                Court {COURTS.find((c) => c.id === confirmedBooking.courtId)?.number} is yours
              </h2>
              <p className="mt-1 text-xs text-[#4B5651]">
                Confirmation code{' '}
                <span className="font-mono-num font-semibold text-[#111815]">
                  {confirmedBooking.code}
                </span>
              </p>

              <dl className="mt-5 py-4 border-y border-[#DCE1DD] space-y-2.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6C7771]">Court</dt>
                  <dd className="font-medium text-[#111815] text-right">
                    {COURTS.find((c) => c.id === confirmedBooking.courtId)?.name}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6C7771]">Date</dt>
                  <dd className="font-mono-num font-medium text-[#111815]">
                    {formatReadableDate(confirmedBooking.date)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6C7771]">Time</dt>
                  <dd className="font-mono-num font-medium text-[#111815]">
                    {formatTimeRange(confirmedBooking.startHour, confirmedBooking.durationMinutes)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6C7771]">Player</dt>
                  <dd className="font-medium text-[#111815]">{confirmedBooking.playerName}</dd>
                </div>
                <div className="flex justify-between gap-3 pt-2 border-t border-[#DCE1DD]">
                  <dt className="font-semibold text-[#111815]">Total Due at Desk</dt>
                  <dd className="font-mono-num font-bold text-[#111815]">
                    ${confirmedBooking.total}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenPass(confirmedBooking)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-md transition-colors cursor-pointer"
                >
                  <QrCode size={15} />
                  Open Check-In Pass
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleExportConfirmedICS(confirmedBooking)}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-[#111815] bg-white border border-[#DCE1DD] hover:border-[#1B4D3E] rounded-md transition-colors cursor-pointer"
                  >
                    <CalendarPlus size={14} />
                    Add to Calendar
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('bookings')}
                    className="inline-flex items-center justify-center py-2.5 px-3 text-xs font-semibold text-[#111815] bg-white border border-[#DCE1DD] hover:border-[#1B4D3E] rounded-md transition-colors cursor-pointer"
                  >
                    My Bookings
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  className="mt-1 text-xs font-medium text-[#4B5651] hover:text-[#111815] cursor-pointer"
                >
                  Book another court
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#DCE1DD] rounded-lg overflow-hidden">
              {selectedCourt && selectedSlot ? (
                <form onSubmit={handleConfirm} noValidate>
                  <div className="aspect-[16/7] bg-[#E8F0EC] overflow-hidden relative">
                    <MediaImage
                      src={selectedCourt.image}
                      alt={selectedCourt.name}
                      className="w-full h-full object-cover"
                      fallbackLabel={selectedCourt.name}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#111815]/75 via-transparent to-transparent"
                    />
                    <div className="absolute bottom-3 left-4 right-4 text-white flex items-end justify-between gap-2">
                      <div>
                        <p className="text-[11px] text-white/80">
                          Court {selectedCourt.number} · {selectedCourt.environmentLabel}
                        </p>
                        <p className="font-display text-base font-semibold leading-tight">
                          {selectedCourt.name}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedSlot(null)}
                        aria-label="Clear selected court"
                        className="text-white/80 hover:text-white p-1 cursor-pointer"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="p-5 space-y-5">
                    {/* Selected Window Summary */}
                    <div className="pb-4 border-b border-[#DCE1DD] flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#6C7771]">
                          {formatReadableDate(selectedDate)}
                        </p>
                        <p className="font-mono-num text-sm font-semibold text-[#111815] mt-0.5">
                          {formatTimeRange(selectedSlot.startHour, duration)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-[#6C7771]">{duration} min</p>
                        <p className="font-mono-num text-sm font-semibold text-[#111815] mt-0.5">
                          ${pricing.courtSubtotal}
                        </p>
                      </div>
                    </div>

                    {/* Player Count Split */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-[#111815]">
                          Split Estimate
                        </span>
                        <span className="font-mono-num text-xs text-[#4B5651]">
                          ${pricing.perPlayer.toFixed(2)} / player
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1 p-1 bg-[#EEF1EE] rounded-md">
                        {([2, 4] as const).map((count) => (
                          <button
                            key={count}
                            type="button"
                            onClick={() => setPlayerCount(count)}
                            className={`py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                              playerCount === count
                                ? 'bg-white text-[#111815] shadow-sm'
                                : 'text-[#4B5651] hover:text-[#111815]'
                            }`}
                          >
                            {count === 2 ? 'Singles (2)' : 'Doubles (4)'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Optional Equipment Add-Ons */}
                    <div>
                      <p className="text-xs font-semibold text-[#111815] mb-2.5">
                        Optional Court Gear
                      </p>
                      <div className="divide-y divide-[#DCE1DD] border-y border-[#DCE1DD]">
                        {ADD_ONS.map((item) => {
                          const qty = addOnQty[item.id] ?? 0;
                          return (
                            <div
                              key={item.id}
                              className="py-2.5 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-[#111815]">{item.name}</p>
                                <p className="font-mono-num text-[11px] text-[#6C7771]">
                                  ${item.price} {item.unitLabel}
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => updateAddOn(item.id, -1)}
                                  disabled={qty === 0}
                                  aria-label={`Remove ${item.name}`}
                                  className="w-7 h-7 rounded border border-[#DCE1DD] flex items-center justify-center text-[#111815] disabled:opacity-35 hover:border-[#1B4D3E] cursor-pointer disabled:cursor-not-allowed"
                                >
                                  <Minus size={12} />
                                </button>
                                <span className="font-mono-num text-xs font-semibold w-4 text-center">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateAddOn(item.id, 1)}
                                  disabled={qty >= 4}
                                  aria-label={`Add ${item.name}`}
                                  className="w-7 h-7 rounded border border-[#DCE1DD] flex items-center justify-center text-[#111815] disabled:opacity-35 hover:border-[#1B4D3E] cursor-pointer disabled:cursor-not-allowed"
                                >
                                  <Plus size={12} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Player Details */}
                    <div className="space-y-3">
                      <p className="text-xs font-semibold text-[#111815]">Player Details</p>
                      <div>
                        <label htmlFor="player-name" className="block text-[11px] text-[#4B5651] mb-1">
                          Full Name
                        </label>
                        <input
                          id="player-name"
                          type="text"
                          value={playerName}
                          onChange={(e) => setPlayerName(e.target.value)}
                          placeholder="e.g. Jordan Reyes"
                          className="w-full px-3 py-2 text-sm bg-white border border-[#DCE1DD] rounded-md text-[#111815] placeholder:text-[#8E9893] focus:border-[#1B4D3E]"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                        <div>
                          <label htmlFor="player-email" className="block text-[11px] text-[#4B5651] mb-1">
                            Email
                          </label>
                          <input
                            id="player-email"
                            type="email"
                            value={playerEmail}
                            onChange={(e) => setPlayerEmail(e.target.value)}
                            placeholder="jordan@example.com"
                            className="w-full px-3 py-2 text-sm bg-white border border-[#DCE1DD] rounded-md text-[#111815] placeholder:text-[#8E9893] focus:border-[#1B4D3E]"
                          />
                        </div>
                        <div>
                          <label htmlFor="player-phone" className="block text-[11px] text-[#4B5651] mb-1">
                            Mobile Phone
                          </label>
                          <input
                            id="player-phone"
                            type="tel"
                            value={playerPhone}
                            onChange={(e) => setPlayerPhone(e.target.value)}
                            placeholder="(555) 234-5678"
                            className="w-full px-3 py-2 text-sm bg-white border border-[#DCE1DD] rounded-md text-[#111815] placeholder:text-[#8E9893] focus:border-[#1B4D3E]"
                          />
                        </div>
                      </div>
                      <div>
                        <label htmlFor="player-notes" className="block text-[11px] text-[#4B5651] mb-1">
                          Notes (Optional)
                        </label>
                        <input
                          id="player-notes"
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Match type or seating request"
                          className="w-full px-3 py-2 text-sm bg-white border border-[#DCE1DD] rounded-md text-[#111815] placeholder:text-[#8E9893] focus:border-[#1B4D3E]"
                        />
                      </div>
                    </div>

                    {formError && (
                      <p role="alert" className="text-xs text-[#B91C1C] font-medium">
                        {formError}
                      </p>
                    )}

                    {/* Itemized Total */}
                    <div className="pt-4 border-t border-[#DCE1DD] space-y-1.5 text-xs">
                      <div className="flex justify-between text-[#4B5651]">
                        <span>Court time ({duration} min)</span>
                        <span className="font-mono-num">${pricing.courtSubtotal}</span>
                      </div>
                      {pricing.addOnSubtotal > 0 && (
                        <div className="flex justify-between text-[#4B5651]">
                          <span>Equipment add-ons</span>
                          <span className="font-mono-num">${pricing.addOnSubtotal}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-base font-bold text-[#111815] pt-2 border-t border-[#DCE1DD]">
                        <span>Total</span>
                        <span className="font-mono-num">${pricing.total}</span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-md transition-colors cursor-pointer"
                    >
                      Confirm Reservation · ${pricing.total}
                    </button>
                    <p className="text-[11px] text-center text-[#6C7771]">
                      Pay on check-in · Free cancellation up to 4 hours prior
                    </p>
                  </div>
                </form>
              ) : (
                <div className="p-6">
                  <h2 className="font-display text-lg font-bold text-[#111815]">
                    Select a Court Time
                  </h2>
                  <p className="mt-2 text-sm text-[#4B5651] leading-relaxed">
                    Click any open price cell in the schedule to hold a court for{' '}
                    <span className="font-semibold text-[#111815]">{duration} minutes</span> on{' '}
                    <span className="font-semibold text-[#111815]">
                      {formatReadableDate(selectedDate)}
                    </span>
                    .
                  </p>
                  <div className="mt-6 pt-5 border-t border-[#DCE1DD] space-y-3 text-xs text-[#4B5651]">
                    <div className="flex justify-between">
                      <span>Indoor AC (Courts 1–2)</span>
                      <span className="font-mono-num font-medium text-[#111815]">$34–$48 / hr</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Covered Pavilion (Courts 3–4)</span>
                      <span className="font-mono-num font-medium text-[#111815]">$32–$42 / hr</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Outdoor Lit (Courts 5–6)</span>
                      <span className="font-mono-num font-medium text-[#111815]">$28–$36 / hr</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
