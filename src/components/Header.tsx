import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  activeView: 'guest' | 'admin';
  onNavigateView: (view: 'guest' | 'admin', sectionId?: string) => void;
  onOpenLookup: () => void;
  preOrderCount: number;
}

export function Header({ activeView, onNavigateView, onOpenLookup }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateView('guest', sectionId);
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-[#1E1C1A]/95 backdrop-blur-md border-b border-white/10 text-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('top')}
          className="font-display text-lg font-extrabold tracking-tight text-[#FAF8F5] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#F5A882] transition-colors"
        >
          AJAY HOTEL
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#D9D2C8]" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => handleLinkClick('menu')}
            className="hover:text-[#FAF8F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            Menu
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('booking')}
            className="hover:text-[#FAF8F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            Dinner Booking
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('seating')}
            className="hover:text-[#FAF8F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            Seating
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('location')}
            className="hover:text-[#FAF8F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            Location
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenLookup();
            }}
            className="hover:text-[#FAF8F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            My Booking
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="hidden md:flex items-center shrink-0">
          {activeView === 'admin' ? (
            <button
              type="button"
              onClick={() => onNavigateView('guest', 'top')}
              className="px-5 py-2.5 text-sm font-semibold rounded-md bg-[#FAF8F5] text-[#1E1C1A] hover:bg-[#E6E0D8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Guest Website
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleLinkClick('booking')}
              className="px-5 py-2.5 text-sm font-semibold rounded-md bg-[#D95D24] text-white hover:bg-[#BF4E1B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book a Table
            </button>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-[#FAF8F5] hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#1E1C1A] border-t border-white/10 px-4 py-4 space-y-1">
          {[
            { label: 'Menu', action: () => handleLinkClick('menu') },
            { label: 'Dinner Booking', action: () => handleLinkClick('booking') },
            { label: 'Seating & Groups', action: () => handleLinkClick('seating') },
            { label: 'Location', action: () => handleLinkClick('location') },
            {
              label: 'My Booking',
              action: () => {
                setMobileMenuOpen(false);
                onOpenLookup();
              },
            },
            {
              label: activeView === 'admin' ? 'Guest Website' : 'Host Dashboard',
              action: () => {
                setMobileMenuOpen(false);
                onNavigateView(activeView === 'admin' ? 'guest' : 'admin', 'top');
              },
            },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className="w-full text-left px-3 py-3 text-base font-medium text-[#FAF8F5] hover:bg-white/10 rounded-md transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
