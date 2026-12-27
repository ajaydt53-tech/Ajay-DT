import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { MEDIA_ASSETS, SEATING_OPTIONS } from '../data/restaurantData';
import { SeatingPreference } from '../types/reservation';

interface SeatingShowcaseProps {
  onSelectSeating: (seating: SeatingPreference) => void;
}

export function SeatingShowcase({ onSelectSeating }: SeatingShowcaseProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="seating" className="no-print py-16 md:py-24 bg-[#FAF8F5] border-b border-[#E6E0D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left: Dining Hall Photograph */}
          <div className="lg:col-span-6 rounded-lg overflow-hidden bg-[#1E1C1A] border border-[#E6E0D8] min-h-[300px]">
            {!imageError ? (
              <img
                src={MEDIA_ASSETS.diningFamilyHall}
                alt="Ajay Hotel Kyathsandra family dining hall featuring warm lighting, walnut tables, and leather booth seating"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-10 text-[#FAF8F5] text-center">
                <p className="font-display text-xl font-semibold">
                  Warm Family Dining Hall · Kyathsandra
                </p>
              </div>
            )}
          </div>

          {/* Right: 3 Seating Styles */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D95D24]">
                Seating &amp; Groups
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1A1817] text-balance">
                Comfortable Tables for Every Kind of Evening
              </h2>
              <p className="mt-3 text-[#6C655D] text-base leading-relaxed">
                Whether you are gathering with relatives in Kyathsandra or pausing along NH-48 for a hot dinner, pick the seating zone that suits your table best.
              </p>
            </div>

            <div className="mt-8 divide-y divide-[#E6E0D8] border-t border-b border-[#E6E0D8]">
              {SEATING_OPTIONS.map((option, idx) => (
                <div
                  key={option.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-xs font-semibold text-[#D95D24] tabular-nums">
                        0{idx + 1}.
                      </span>
                      <h3 className="font-display text-lg font-bold text-[#1A1817]">
                        {option.title}
                      </h3>
                    </div>
                    <p className="mt-1 text-sm text-[#6C655D]">
                      {option.capacityNote} · {option.bestFor}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectSeating(option.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A1817] hover:text-[#D95D24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Reserve
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
