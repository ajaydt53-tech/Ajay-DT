import { RESTAURANT_INFO } from '../data/restaurantData';

interface FooterProps {
  onNavigateView: (view: 'guest' | 'admin', sectionId?: string) => void;
  onOpenLookup: () => void;
}

export function Footer({ onNavigateView, onOpenLookup }: FooterProps) {
  return (
    <footer className="no-print bg-[#1E1C1A] text-[#FAF8F5] pt-14 pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-extrabold tracking-tight text-[#FAF8F5]">
              AJAY HOTEL
            </p>
            <p className="text-sm text-[#D9D2C8] mt-3 max-w-sm leading-relaxed">
              Welcoming Veg &amp; Non-Veg family dining in Kyathsandra, Tumakuru. Serving freshly cooked North Indian, Tandoor, Biryani, and regional favorites every evening.
            </p>
            <p className="text-xs text-[#F5A882] font-semibold mt-4 tabular-nums">
              Dinner Service: Daily {RESTAURANT_INFO.hoursDisplay} (Last Order {RESTAURANT_INFO.lastOrderTime})
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A9A094] mb-3">
              Explore
            </p>
            <button
              type="button"
              onClick={() => onNavigateView('guest', 'booking')}
              className="block text-[#D9D2C8] hover:text-[#FAF8F5] cursor-pointer"
            >
              Book a Dinner Table
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('guest', 'menu')}
              className="block text-[#D9D2C8] hover:text-[#FAF8F5] cursor-pointer"
            >
              Veg &amp; Non-Veg Menu
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('guest', 'seating')}
              className="block text-[#D9D2C8] hover:text-[#FAF8F5] cursor-pointer"
            >
              Seating &amp; Groups
            </button>
            <button
              type="button"
              onClick={onOpenLookup}
              className="block text-[#D9D2C8] hover:text-[#FAF8F5] cursor-pointer"
            >
              Manage / Cancel Booking
            </button>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A9A094] mb-3">
              Visit &amp; Contact
            </p>
            <p className="text-[#D9D2C8] leading-relaxed">
              {RESTAURANT_INFO.fullAddress}
            </p>
            <a
              href={RESTAURANT_INFO.phoneHref}
              className="inline-block text-[#FAF8F5] font-semibold hover:text-[#F5A882] tabular-nums"
            >
              {RESTAURANT_INFO.phoneDisplay}
            </a>
            <div className="pt-3">
              <button
                type="button"
                onClick={() => onNavigateView('admin', 'top')}
                className="text-xs font-semibold text-[#D9D2C8] underline underline-offset-4 decoration-[#D95D24] hover:text-[#FAF8F5] cursor-pointer"
              >
                Open Host Dashboard (/admin)
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#A9A094]">
          <p>© {new Date().getFullYear()} Ajay Hotel, Kyathsandra, Tumakuru.</p>
          <p>Free Street Parking · Family Dining · Evening Takeout Counter</p>
        </div>
      </div>
    </footer>
  );
}
