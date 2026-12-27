import { useState } from 'react';
import {
  Car,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

const LANDMARKS = [
  {
    id: 'ajay',
    name: 'Ajay Hotel (Kyathsandra)',
    note: 'Evening Dinner 7:00 PM – 10:00 PM · Free street parking outside',
    x: 290,
    y: 165,
    primary: true,
  },
  {
    id: 'bus-stand',
    name: 'Kyathsandra Bus Stand',
    note: '2 mins walk east along BH Road',
    x: 410,
    y: 175,
    primary: false,
  },
  {
    id: 'nh48',
    name: 'NH-48 Highway Exit',
    note: 'Easy 4-minute approach for highway travelers',
    x: 155,
    y: 235,
    primary: false,
  },
  {
    id: 'matha',
    name: 'Siddaganga Matha Road',
    note: 'Direct junction toward the landmark',
    x: 345,
    y: 78,
    primary: false,
  },
];

export function LocationSection() {
  const [selectedLandmark, setSelectedLandmark] = useState(LANDMARKS[0]);

  return (
    <section id="location" className="no-print py-16 md:py-24 bg-white border-b border-[#E6E0D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D95D24]">
            Visit Us in Tumakuru
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1A1817] text-balance">
            Easy to Reach on the BH Road / NH-48 Corridor
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Hours & Visit Info */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#FAF8F5] border border-[#E6E0D8] rounded-lg p-6 sm:p-8">
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D95D24]">
                  <Clock className="w-4 h-4" />
                  Operating Hours
                </div>
                <p className="mt-2 font-display text-2xl font-bold text-[#1A1817] tabular-nums">
                  Daily: {RESTAURANT_INFO.hoursDisplay}
                </p>
                <p className="text-sm text-[#6C655D] mt-1">
                  Last dine-in &amp; parcel order accepted at {RESTAURANT_INFO.lastOrderTime}.
                </p>
              </div>

              <div className="pt-5 border-t border-[#E6E0D8]">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6C655D]">
                  <MapPin className="w-4 h-4 text-[#D95D24]" />
                  Restaurant Address
                </div>
                <p className="mt-2 text-base font-semibold text-[#1A1817] leading-snug">
                  {RESTAURANT_INFO.name}
                </p>
                <p className="text-sm text-[#6C655D] mt-1 leading-relaxed">
                  {RESTAURANT_INFO.fullAddress}
                </p>
              </div>

              <ul className="pt-5 border-t border-[#E6E0D8] space-y-3 text-sm text-[#1A1817]">
                <li className="flex items-start gap-2.5">
                  <Car className="w-4 h-4 text-[#2E7D32] mt-0.5 shrink-0" />
                  <span>Free street parking available for cars and two-wheelers</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-[#D95D24] mt-0.5 shrink-0" />
                  <span>Family-friendly seating with separate Veg &amp; Non-Veg serving care</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShoppingBag className="w-4 h-4 text-[#1A1817] mt-0.5 shrink-0" />
                  <span>Dedicated evening takeout / parcel counter near the entrance</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E6E0D8] flex flex-wrap gap-3">
              <a
                href={RESTAURANT_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#1E1C1A] hover:bg-[#322E2A] text-[#FAF8F5] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4" />
                Call {RESTAURANT_INFO.phoneDisplay}
              </a>
              <a
                href={RESTAURANT_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md border border-[#E6E0D8] bg-white hover:bg-[#FAF8F5] text-[#1A1817] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Directions
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right: Interactive Schematic Neighborhood Map */}
          <div className="lg:col-span-7 bg-[#F3EFE9] border border-[#E6E0D8] rounded-lg overflow-hidden flex flex-col">
            <div className="relative flex-1 min-h-[300px]">
              <svg
                viewBox="0 0 600 320"
                className="w-full h-full object-cover"
                role="img"
                aria-label="Interactive neighborhood map showing Ajay Hotel in Kyathsandra, Tumakuru near BH Road and NH-48"
              >
                {/* Ground plane */}
                <rect width="600" height="320" fill="#F3EFE9" />

                {/* Subtle grid blocks */}
                <path
                  d="M0 60 H600 M0 120 H600 M0 200 H600 M0 265 H600 M90 0 V320 M210 0 V320 M330 0 V320 M470 0 V320"
                  stroke="#E5DDD1"
                  strokeWidth="1"
                />

                {/* Green park area */}
                <rect x="435" y="42" width="110" height="65" rx="8" fill="#DFEAD8" />
                <text x="490" y="79" textAnchor="middle" fill="#466A43" fontSize="11" fontWeight="600">
                  Kyathsandra Park
                </text>

                {/* NH-48 Highway corridor */}
                <path
                  d="M-20 275 Q 160 245 340 280 T 620 265"
                  fill="none"
                  stroke="#C9C0B3"
                  strokeWidth="22"
                />
                <path
                  d="M-20 275 Q 160 245 340 280 T 620 265"
                  fill="none"
                  stroke="#FAF8F5"
                  strokeWidth="2"
                  strokeDasharray="10 10"
                />
                <text x="112" y="294" fill="#6C655D" fontSize="11" fontWeight="700">
                  NH-48 (Bengaluru – Tumakuru Hwy)
                </text>

                {/* BH Road (main town arterial) */}
                <path
                  d="M-20 155 Q 240 165 620 185"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="14"
                />
                <path
                  d="M-20 155 Q 240 165 620 185"
                  fill="none"
                  stroke="#D9D2C8"
                  strokeWidth="1.5"
                />
                <text x="68" y="143" fill="#6C655D" fontSize="11" fontWeight="600">
                  ← Tumakuru City (BH Road)
                </text>
                <text x="478" y="206" fill="#6C655D" fontSize="11" fontWeight="600">
                  Bengaluru →
                </text>

                {/* Cross road toward Siddaganga Matha */}
                <path
                  d="M320 170 L360 15"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="10"
                />
                <path
                  d="M155 250 L205 162"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="8"
                />

                {/* Interactive Landmark Markers */}
                {LANDMARKS.map((lm) => {
                  const isSelected = selectedLandmark.id === lm.id;
                  return (
                    <g
                      key={lm.id}
                      onClick={() => setSelectedLandmark(lm)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedLandmark(lm);
                        }
                      }}
                    >
                      {lm.primary ? (
                        <>
                          <circle
                            cx={lm.x}
                            cy={lm.y}
                            r={isSelected ? 22 : 18}
                            fill="#D95D24"
                            fillOpacity="0.2"
                          />
                          <circle
                            cx={lm.x}
                            cy={lm.y}
                            r="11"
                            fill="#D95D24"
                            stroke="#FFFFFF"
                            strokeWidth="3"
                          />
                          <rect
                            x={lm.x - 62}
                            y={lm.y - 44}
                            width="124"
                            height="24"
                            rx="5"
                            fill="#1E1C1A"
                          />
                          <text
                            x={lm.x}
                            y={lm.y - 28}
                            textAnchor="middle"
                            fill="#FAF8F5"
                            fontSize="11"
                            fontWeight="700"
                          >
                            AJAY HOTEL
                          </text>
                        </>
                      ) : (
                        <>
                          <circle
                            cx={lm.x}
                            cy={lm.y}
                            r={isSelected ? 9 : 7}
                            fill={isSelected ? '#1E1C1A' : '#6C655D'}
                            stroke="#FFFFFF"
                            strokeWidth="2.5"
                          />
                          <text
                            x={lm.x}
                            y={lm.y - 14}
                            textAnchor="middle"
                            fill="#1A1817"
                            fontSize="10.5"
                            fontWeight="600"
                          >
                            {lm.name.split(' ')[0]} {lm.name.split(' ')[1]}
                          </text>
                        </>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Interactive Landmark Info Strip */}
            <div className="bg-white border-t border-[#E6E0D8] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display text-sm font-bold text-[#1A1817]">
                  {selectedLandmark.name}
                </p>
                <p className="text-xs text-[#6C655D] mt-0.5">
                  {selectedLandmark.note}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {LANDMARKS.map((lm) => (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => setSelectedLandmark(lm)}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      selectedLandmark.id === lm.id
                        ? 'bg-[#1E1C1A] text-[#FAF8F5]'
                        : 'bg-[#FAF8F5] text-[#6C655D] hover:text-[#1A1817]'
                    }`}
                  >
                    {lm.id === 'ajay'
                      ? 'Hotel'
                      : lm.id === 'bus-stand'
                        ? 'Bus Stand'
                        : lm.id === 'nh48'
                          ? 'NH-48'
                          : 'Matha Rd'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
