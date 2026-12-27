import { useEffect, useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import {
  MenuItem,
  PreOrderedItem,
  QuickReservePreset,
  Reservation,
  ReservationStatus,
  SeatingPreference,
  TimeSlot,
} from './types/reservation';
import {
  generateBookingId,
  getTodayISO,
  loadReservations,
  saveReservations,
  updateReservationStatus,
  updateReservationTable,
} from './lib/reservationStore';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { BookingEngine } from './components/BookingEngine';
import { MenuShowcase } from './components/MenuShowcase';
import { SeatingShowcase } from './components/SeatingShowcase';
import { LocationSection } from './components/LocationSection';
import { LookupBookingModal } from './components/LookupBookingModal';
import { HostDashboard } from './components/HostDashboard';
import { Footer } from './components/Footer';

function isAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname === '/admin' ||
    window.location.hash === '#/admin' ||
    window.location.hash === '#admin'
  );
}

export default function App() {
  const [activeView, setActiveView] = useState<'guest' | 'admin'>(() =>
    isAdminRoute() ? 'admin' : 'guest'
  );
  const [reservations, setReservations] = useState<Reservation[]>(() =>
    loadReservations()
  );
  const [preOrderedItems, setPreOrderedItems] = useState<PreOrderedItem[]>([]);
  const [quickPreset, setQuickPreset] = useState<QuickReservePreset | null>(null);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupQuery, setLookupQuery] = useState('');

  useEffect(() => {
    const handleHashOrPop = () => {
      setActiveView(isAdminRoute() ? 'admin' : 'guest');
    };
    window.addEventListener('hashchange', handleHashOrPop);
    window.addEventListener('popstate', handleHashOrPop);
    return () => {
      window.removeEventListener('hashchange', handleHashOrPop);
      window.removeEventListener('popstate', handleHashOrPop);
    };
  }, []);

  const scrollToSection = (sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const handleNavigateView = (view: 'guest' | 'admin', sectionId?: string) => {
    setActiveView(view);
    if (view === 'admin') {
      if (window.location.hash !== '#/admin') {
        window.history.pushState(null, '', '#/admin');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (window.location.hash === '#/admin' || window.location.hash === '#admin') {
        window.history.pushState(null, '', window.location.pathname || '/');
      }
      if (sectionId) {
        setTimeout(() => scrollToSection(sectionId), 30);
      }
    }
  };

  const handleQuickReserve = (
    date: string,
    timeSlot: TimeSlot,
    partySize: number
  ) => {
    setQuickPreset({ date, timeSlot, partySize, timestamp: Date.now() });
    scrollToSection('booking');
  };

  const handleSelectSeating = (seatingPreference: SeatingPreference) => {
    setQuickPreset({
      date: getTodayISO(),
      timeSlot: '7:30 PM',
      partySize: 4,
      seatingPreference,
      timestamp: Date.now(),
    });
    scrollToSection('booking');
  };

  const handleAddDish = (dish: MenuItem) => {
    setPreOrderedItems((prev) => {
      const existing = prev.find((i) => i.dishId === dish.id);
      if (existing) {
        return prev.map((i) =>
          i.dishId === dish.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          dishId: dish.id,
          name: dish.name,
          quantity: 1,
          price: dish.price,
          isVeg: dish.isVeg,
        },
      ];
    });
  };

  const handleUpdateDishQty = (dishId: string, delta: number) => {
    setPreOrderedItems((prev) =>
      prev
        .map((i) =>
          i.dishId === dishId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const handleCreateReservation = (
    data: Omit<Reservation, 'id' | 'createdAt' | 'status' | 'tableNumber'>
  ): Reservation => {
    const newBooking: Reservation = {
      ...data,
      id: generateBookingId(reservations),
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
      tableNumber: '',
    };
    const next = [newBooking, ...reservations];
    setReservations(next);
    saveReservations(next);
    setPreOrderedItems([]);
    return newBooking;
  };

  const handleUpdateStatus = (id: string, status: ReservationStatus) => {
    const next = updateReservationStatus(reservations, id, status);
    setReservations(next);
  };

  const handleUpdateTable = (id: string, tableNumber: string) => {
    const next = updateReservationTable(reservations, id, tableNumber);
    setReservations(next);
  };

  const handleOpenLookup = (prefillId?: string) => {
    setLookupQuery(prefillId ?? '');
    setLookupOpen(true);
  };

  const preOrderCount = preOrderedItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1A1817]">
      <Header
        activeView={activeView}
        onNavigateView={handleNavigateView}
        onOpenLookup={() => handleOpenLookup()}
        preOrderCount={preOrderCount}
      />

      {activeView === 'admin' ? (
        <HostDashboard
          reservations={reservations}
          onUpdateStatus={handleUpdateStatus}
          onUpdateTable={handleUpdateTable}
          onAddWalkIn={(data) => {
            handleCreateReservation(data);
          }}
          onBackToGuest={() => handleNavigateView('guest', 'top')}
        />
      ) : (
        <main className="flex-1">
          <HeroSection
            onQuickReserve={handleQuickReserve}
            onExploreMenu={() => scrollToSection('menu')}
          />

          <BookingEngine
            reservations={reservations}
            quickPreset={quickPreset}
            preOrderedItems={preOrderedItems}
            onUpdatePreOrderQty={handleUpdateDishQty}
            onClearPreOrder={() => setPreOrderedItems([])}
            onCreateReservation={handleCreateReservation}
            onOpenLookup={handleOpenLookup}
            onScrollToMenu={() => scrollToSection('menu')}
          />

          <MenuShowcase
            preOrderedItems={preOrderedItems}
            onAddDish={handleAddDish}
            onUpdateDishQty={handleUpdateDishQty}
            onGoToBooking={() => scrollToSection('booking')}
          />

          <SeatingShowcase onSelectSeating={handleSelectSeating} />

          <LocationSection />
        </main>
      )}

      <Footer
        onNavigateView={handleNavigateView}
        onOpenLookup={() => handleOpenLookup()}
      />

      {/* Sticky mobile bottom CTA (kept slim well under 15% viewport height) */}
      {activeView === 'guest' && (
        <div className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#1E1C1A]/95 backdrop-blur-sm border-t border-white/10 px-4 py-2.5">
          <button
            type="button"
            onClick={() => scrollToSection('booking')}
            className="w-full h-11 rounded-md bg-[#D95D24] hover:bg-[#BF4E1B] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <CalendarCheck className="w-4 h-4" />
            Book Dinner Table
            {preOrderCount > 0 ? ` (${preOrderCount} dishes)` : ''}
          </button>
        </div>
      )}

      <LookupBookingModal
        isOpen={lookupOpen}
        initialQuery={lookupQuery}
        reservations={reservations}
        onClose={() => setLookupOpen(false)}
        onCancelReservation={(id) => handleUpdateStatus(id, 'Cancelled')}
      />
    </div>
  );
}
