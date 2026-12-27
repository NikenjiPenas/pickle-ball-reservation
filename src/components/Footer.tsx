import type { AppView } from '../types';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#DCE1DD] bg-white mt-20">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#DCE1DD]">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-xl font-bold tracking-tight text-[#111815] cursor-pointer"
            >
              PickleReserve
            </button>
            <p className="mt-3 text-sm text-[#4B5651] leading-relaxed max-w-sm">
              Dedicated online court booking for six regulation indoor, covered, and outdoor lit
              pickleball courts. Real-time availability, drop-in play, and direct court check-in.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-[#111815] tracking-wide mb-3">
              Club Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-[#4B5651]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('courts')}
                  className="hover:text-[#111815] transition-colors cursor-pointer"
                >
                  Courts &amp; Surfaces
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('reserve')}
                  className="hover:text-[#111815] transition-colors cursor-pointer"
                >
                  Reserve a Court
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('open-play')}
                  className="hover:text-[#111815] transition-colors cursor-pointer"
                >
                  Open Play &amp; Clinics
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('bookings')}
                  className="hover:text-[#111815] transition-colors cursor-pointer"
                >
                  My Bookings
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold text-[#111815] tracking-wide mb-3">
              Facility &amp; Hours
            </h3>
            <div className="space-y-1.5 text-sm text-[#4B5651] tabular-nums">
              <p>Daily Play: 6:00 AM – 10:00 PM</p>
              <p>410 Cedar Ridge Way, Pavilion District</p>
              <p>desk@picklereserve.club · (555) 480-2190</p>
              <p className="pt-1 text-xs text-[#6C7771]">
                Free cancellation up to 4 hours before court start.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[#6C7771]">
          <p>&copy; {new Date().getFullYear()} PickleReserve Club. All rights reserved.</p>
          <p>6 Regulation Courts · Indoor AC, Covered Cedar Pavilion &amp; Outdoor Lit</p>
        </div>
      </div>
    </footer>
  );
}
