import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { COURTS } from '../data/clubData';
import type { CourtEnvironment } from '../types';
import { MediaImage } from './MediaImage';

interface CourtsViewProps {
  onReserveCourt: (courtId: string) => void;
}

type FilterOption = 'all' | CourtEnvironment;

const FILTER_OPTIONS: Array<{ value: FilterOption; label: string }> = [
  { value: 'all', label: 'All Courts (6)' },
  { value: 'indoor', label: 'Indoor AC (2)' },
  { value: 'covered', label: 'Covered (2)' },
  { value: 'outdoor', label: 'Outdoor Lit (2)' },
];

export function CourtsView({ onReserveCourt }: CourtsViewProps) {
  const [filter, setFilter] = useState<FilterOption>('all');

  const visibleCourts =
    filter === 'all' ? COURTS : COURTS.filter((c) => c.environment === filter);

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 animate-panel-in">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#DCE1DD]">
        <div>
          <p className="text-xs font-medium text-[#4B5651] mb-2">Facility Directory</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111815]">
            Courts &amp; Playing Surfaces
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#4B5651] max-w-xl">
            Every court features regulation USAPA dimensions, permanent net posts, and dedicated
            lighting rated for crisp evening play.
          </p>
        </div>

        {/* Interactive filter control */}
        <div
          role="tablist"
          aria-label="Filter courts by environment"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EEF1EE] rounded-lg self-start lg:self-auto"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(opt.value)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#111815] shadow-sm'
                    : 'text-[#4B5651] hover:text-[#111815]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pricing Key */}
      <div className="py-4 border-b border-[#DCE1DD] flex flex-wrap items-center justify-between gap-3 text-xs text-[#4B5651]">
        <span>
          <strong className="font-semibold text-[#111815]">Off-Peak Hours:</strong> Weekdays 6–7 AM,
          10 AM–5 PM, 9–10 PM · Weekends before 8 AM &amp; after 2 PM
        </span>
        <span>
          <strong className="font-semibold text-[#111815]">Peak Hours:</strong> Weekdays 7–10 AM,
          5–9 PM · Weekends 8 AM–2 PM
        </span>
      </div>

      {/* Court Cards */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleCourts.map((court) => (
          <article
            key={court.id}
            className="bg-white border border-[#DCE1DD] rounded-lg overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/10] overflow-hidden bg-[#E8F0EC]">
              <MediaImage
                src={court.image}
                alt={`${court.name} — ${court.environmentLabel}`}
                className="w-full h-full object-cover"
                fallbackLabel={court.name}
              />
            </div>

            <div className="p-6 flex flex-col flex-1">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#6C7771]">
                    Court {court.number} · {court.environmentLabel}
                    {court.isChampionship ? ' · Championship Spec' : ''}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#111815] mt-1">
                    {court.name}
                  </h2>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono-num text-lg font-semibold text-[#111815]">
                    ${court.rateOffPeak}–${court.ratePeak}
                  </p>
                  <p className="text-xs text-[#6C7771]">per hour</p>
                </div>
              </div>

              <p className="mt-3 text-sm text-[#4B5651] leading-relaxed">{court.description}</p>

              {/* Spec Ledger */}
              <dl className="mt-5 pt-4 border-t border-[#DCE1DD] grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                <div>
                  <dt className="text-[#6C7771]">Surface</dt>
                  <dd className="font-medium text-[#111815] mt-0.5">{court.surface}</dd>
                </div>
                <div>
                  <dt className="text-[#6C7771]">Lighting</dt>
                  <dd className="font-medium text-[#111815] mt-0.5">{court.lighting}</dd>
                </div>
                <div>
                  <dt className="text-[#6C7771]">Capacity</dt>
                  <dd className="font-medium text-[#111815] mt-0.5">{court.capacity}</dd>
                </div>
                <div>
                  <dt className="text-[#6C7771]">Overhead</dt>
                  <dd className="font-medium text-[#111815] mt-0.5">
                    {court.ceilingHeight ?? 'Open air sky'}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 pt-4 border-t border-[#DCE1DD] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-xs text-[#4B5651]">{court.features.slice(0, 2).join(' · ')}</p>
                <button
                  type="button"
                  onClick={() => onReserveCourt(court.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Reserve Court {court.number}
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
