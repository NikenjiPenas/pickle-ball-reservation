import { CalendarPlus, X } from 'lucide-react';
import { ADD_ONS, COURTS } from '../data/clubData';
import type { Reservation } from '../types';
import { downloadICS, formatReadableDate, formatTimeRange } from '../utils/storage';

interface CheckInPassModalProps {
  reservation: Reservation | null;
  onClose: () => void;
}

function DeterministicPassPattern({ seed }: { seed: string }) {
  const size = 9;
  const cells: Array<{ x: number; y: number }> = [];
  let hash = 7;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 33 + seed.charCodeAt(i)) | 0;
  }

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const isCorner =
        (x < 3 && y < 3) || (x >= size - 3 && y < 3) || (x < 3 && y >= size - 3);
      if (isCorner) {
        const isEdge =
          x === 0 || x === 2 || x === size - 1 || x === size - 3 || y === 0 || y === 2 || y === size - 1 || y === size - 3;
        const isCenterDot =
          (x === 1 && y === 1) || (x === size - 2 && y === 1) || (x === 1 && y === size - 2);
        if (isEdge || isCenterDot) {
          cells.push({ x, y });
        }
      } else {
        const mix = Math.abs(hash ^ (x * 19 + y * 37));
        if (mix % 2 === 0) {
          cells.push({ x, y });
        }
      }
    }
  }

  return (
    <svg
      width="132"
      height="132"
      viewBox={`0 0 ${size} ${size}`}
      aria-label={`Check-in code graphic for ${seed}`}
      className="bg-white p-2 border border-[#DCE1DD] rounded-md"
    >
      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x}
          y={cell.y}
          width="0.92"
          height="0.92"
          fill="#111815"
        />
      ))}
    </svg>
  );
}

export function CheckInPassModal({ reservation, onClose }: CheckInPassModalProps) {
  if (!reservation) return null;

  const court = COURTS.find((c) => c.id === reservation.courtId);

  const handleDownload = () => {
    downloadICS({
      title: `Pickleball — ${court?.name ?? 'Court'} (${reservation.code})`,
      description: `PickleReserve confirmation ${reservation.code} for ${reservation.playerName}.`,
      location: `410 Cedar Ridge Way — ${court?.name ?? ''}`,
      date: reservation.date,
      startHour: reservation.startHour,
      durationMinutes: reservation.durationMinutes,
      filename: `picklereserve-${reservation.code.toLowerCase()}.ics`,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111815]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkin-pass-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-[#DCE1DD] rounded-lg overflow-hidden animate-panel-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#1B4D3E] px-6 py-5 text-white flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium text-white/80">Digital Check-In Pass</p>
            <h2 id="checkin-pass-title" className="font-display text-2xl font-bold mt-0.5">
              {court?.name ?? 'PickleReserve Court'}
            </h2>
            <p className="font-mono-num text-xs text-white/85 mt-1">{reservation.code}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pass modal"
            className="text-white/80 hover:text-white p-1 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-5 border-b border-[#DCE1DD]">
            <DeterministicPassPattern seed={`${reservation.code}-${reservation.date}-${reservation.courtId}`} />
            <div className="text-center sm:text-left">
              <p className="text-xs text-[#6C7771]">Show at Front Desk</p>
              <p className="font-mono-num text-xl font-bold text-[#111815] mt-0.5">
                {reservation.code}
              </p>
              <p className="text-xs text-[#4B5651] mt-2 leading-relaxed">
                Check in up to 15 minutes before play. Gear rentals wait courtside.
              </p>
            </div>
          </div>

          <dl className="py-5 space-y-2.5 text-sm border-b border-[#DCE1DD]">
            <div className="flex justify-between">
              <dt className="text-[#6C7771]">Date</dt>
              <dd className="font-mono-num font-medium text-[#111815]">
                {formatReadableDate(reservation.date)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6C7771]">Time Window</dt>
              <dd className="font-mono-num font-medium text-[#111815]">
                {formatTimeRange(reservation.startHour, reservation.durationMinutes)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6C7771]">Player</dt>
              <dd className="font-medium text-[#111815]">{reservation.playerName}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6C7771]">Group Size</dt>
              <dd className="font-medium text-[#111815]">{reservation.playerCount} players</dd>
            </div>
            {reservation.addOns.length > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-[#6C7771] shrink-0">Gear</dt>
                <dd className="font-medium text-[#111815] text-right">
                  {reservation.addOns
                    .map((item) => {
                      const info = ADD_ONS.find((a) => a.id === item.id);
                      return `${item.quantity}x ${info?.name ?? item.id}`;
                    })
                    .join(', ')}
                </dd>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-[#DCE1DD]">
              <dt className="font-semibold text-[#111815]">Total</dt>
              <dd className="font-mono-num font-bold text-[#111815]">${reservation.total}</dd>
            </div>
          </dl>

          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={handleDownload}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-md transition-colors cursor-pointer"
            >
              <CalendarPlus size={14} />
              Save to Calendar (.ics)
            </button>
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 text-xs font-semibold text-[#111815] border border-[#DCE1DD] hover:border-[#1B4D3E] rounded-md transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
