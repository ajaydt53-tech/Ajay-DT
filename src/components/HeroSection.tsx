import { useState } from 'react';
import { Calendar, Clock, Users, ArrowRight } from 'lucide-react';
import { MEDIA_ASSETS, RESTAURANT_INFO, TIME_SLOTS } from '../data/restaurantData';
import { TimeSlot } from '../types/reservation';
import { getTodayISO } from '../lib/reservationStore';

interface HeroSectionProps {
  onQuickReserve: (date: string, timeSlot: TimeSlot, partySize: number) => void;
  onExploreMenu: () => void;
}

export function HeroSection({ onQuickReserve, onExploreMenu }: HeroSectionProps) {
  const today = getTodayISO();
  const [date, setDate] = useState(today);
  const [timeSlot, setTimeSlot] = useState<TimeSlot>('7:30 PM');
  const [partySize, setPartySize] = useState(4);
  const [imageError, setImageError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickReserve(date, timeSlot, partySize);
  };

  return (
    <section
      id="top"
      className="no-print relative bg-[#1E1C1A] text-[#FAF8F5] overflow-hidden"
    >
      {/* Full-bleed atmospheric background photograph */}
      <div className="absolute inset-0">
        {!imageError ? (
          <img
            src={MEDIA_ASSETS.heroEveningDining}
            alt="Evening dinner spread at Ajay Hotel Kyathsandra featuring Chicken Dum Biryani, sizzling tandoori platter, Paneer Butter Masala, and warm butter garlic naan"
            className="w-full h-full object-cover object-center opacity-55"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#2B2420] via-[#1E1C1A] to-[#141210]" />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#1E1C1A] via-[#1E1C1A]/70 to-[#1E1C1A]/55"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-14 md:pt-24 md:pb-20">
        {/* Clean unboxed metadata line */}
        <p className="text-xs sm:text-sm font-medium text-[#E9DFD3] tracking-wide mb-5">
          <span>Veg &amp; Non-Veg Kitchen</span>
          <span className="mx-2.5 text-[#D95D24]" aria-hidden="true">·</span>
          <span>Dinner Service: {RESTAURANT_INFO.hoursDisplay}</span>
          <span className="mx-2.5 text-[#D95D24]" aria-hidden="true">·</span>
          <span>Kyathsandra, Tumakuru</span>
        </p>

        <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-[#FAF8F5] max-w-3xl text-balance">
          Authentic Veg &amp; Non-Veg Evening Dining in Kyathsandra, Tumakuru.
        </h1>

        <p className="mt-5 text-base sm:text-lg text-[#DFD8CE] max-w-2xl leading-relaxed">
          Freshly prepared North Indian, Tandoor, Biryani, and regional favorites served hot every evening from 7:00 PM to 10:00 PM.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-6 text-sm text-[#CFC6BA]">
          <button
            type="button"
            onClick={onExploreMenu}
            className="inline-flex items-center gap-1.5 font-medium text-[#FAF8F5] underline underline-offset-4 decoration-[#D95D24] hover:text-[#F5A882] transition-colors cursor-pointer"
          >
            Browse tonight&apos;s menu
            <ArrowRight className="w-4 h-4" />
          </button>
          <span className="hidden sm:inline text-white/25" aria-hidden="true">|</span>
          <span>Family &amp; Group Dining · NH-48 / BH Road Stop</span>
        </div>

        {/* Inline Quick-Action Booking Bar */}
        <form
          onSubmit={handleSubmit}
          className="mt-12 bg-[#FAF8F5] text-[#1A1817] rounded-lg p-3 sm:p-4 shadow-xl border border-[#E6E0D8]"
          aria-label="Quick dinner table reservation"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <label className="block">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#6C655D] mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#D95D24]" />
                Date
              </span>
              <input
                type="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full h-11 px-3 rounded-md border border-[#E6E0D8] bg-white text-sm font-medium text-[#1A1817] tabular-nums focus:border-[#D95D24] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#6C655D] mb-1.5">
                <Clock className="w-3.5 h-3.5 text-[#D95D24]" />
                Evening Time Slot
              </span>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value as TimeSlot)}
                className="w-full h-11 px-3 rounded-md border border-[#E6E0D8] bg-white text-sm font-medium text-[#1A1817] tabular-nums focus:border-[#D95D24] focus:outline-none cursor-pointer"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot.value} value={slot.value}>
                    {slot.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#6C655D] mb-1.5">
                <Users className="w-3.5 h-3.5 text-[#D95D24]" />
                Party Size
              </span>
              <select
                value={partySize}
                onChange={(e) => setPartySize(Number(e.target.value))}
                className="w-full h-11 px-3 rounded-md border border-[#E6E0D8] bg-white text-sm font-medium text-[#1A1817] tabular-nums focus:border-[#D95D24] focus:outline-none cursor-pointer"
              >
                {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'Guest' : 'Guests'} {n >= 9 ? '(Group)' : ''}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="submit"
              className="w-full h-11 px-6 rounded-md bg-[#D95D24] hover:bg-[#BF4E1B] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2"
            >
              Reserve Now
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <p className="mt-2.5 text-xs text-[#6C655D] flex flex-wrap items-center justify-between gap-2 px-0.5">
            <span>Last kitchen order at {RESTAURANT_INFO.lastOrderTime} · Closes {RESTAURANT_INFO.hoursDisplay.split('–')[1].trim()}</span>
            <span>No advance payment required · Pay at table</span>
          </p>
        </form>
      </div>
    </section>
  );
}
