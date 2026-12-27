import { useEffect, useState } from 'react';
import { Download, Printer, Search, Share2, X } from 'lucide-react';
import { Reservation } from '../types/reservation';
import { SEATING_OPTIONS } from '../data/restaurantData';
import {
  buildWhatsAppConfirmationUrl,
  downloadBookingPassImage,
  formatReadableDate,
} from '../lib/reservationStore';
import { DietaryMark } from './DietaryMark';

interface LookupBookingModalProps {
  isOpen: boolean;
  initialQuery?: string;
  reservations: Reservation[];
  onClose: () => void;
  onCancelReservation: (id: string) => void;
}

export function LookupBookingModal({
  isOpen,
  initialQuery = '',
  reservations,
  onClose,
  onCancelReservation,
}: LookupBookingModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [matches, setMatches] = useState<Reservation[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery(initialQuery);
    setConfirmCancelId(null);
    if (initialQuery.trim()) {
      const q = initialQuery.trim().toLowerCase();
      setMatches(
        reservations.filter(
          (r) => r.id.toLowerCase() === q || r.phone.includes(q.replace(/\D/g, '') || '__')
        )
      );
      setHasSearched(true);
    } else {
      setMatches([]);
      setHasSearched(false);
    }
  }, [isOpen, initialQuery, reservations]);

  if (!isOpen) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = query.trim();
    if (!raw) return;
    const upper = raw.toUpperCase();
    const digits = raw.replace(/\D/g, '');
    const found = reservations.filter(
      (r) =>
        r.id.toUpperCase() === upper ||
        r.id.toUpperCase().includes(upper) ||
        (digits.length >= 6 && r.phone.includes(digits))
    );
    setMatches(found);
    setHasSearched(true);
    setConfirmCancelId(null);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1C1A]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lookup-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#FAF8F5] border border-[#E6E0D8] rounded-lg shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#1E1C1A] text-[#FAF8F5] flex items-center justify-between gap-4">
          <div>
            <h2 id="lookup-modal-title" className="font-display text-lg font-bold">
              Manage / Cancel Booking
            </h2>
            <p className="text-xs text-[#D9D2C8]">
              Look up with Booking ID (e.g., AJAY-7042) or 10-digit mobile number
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking lookup"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#FAF8F5] hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <form onSubmit={handleSearch} className="flex gap-2.5">
            <label className="relative flex-1">
              <span className="sr-only">Booking ID or mobile number</span>
              <Search className="w-4 h-4 text-[#6C655D] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="AJAY-7042 or 9845123401"
                className="w-full h-11 pl-9 pr-3 rounded-md border border-[#E6E0D8] bg-white text-sm text-[#1A1817] focus:border-[#D95D24] focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="px-5 h-11 rounded-md bg-[#D95D24] hover:bg-[#BF4E1B] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Find Booking
            </button>
          </form>

          {!hasSearched && (
            <p className="text-xs text-[#6C655D]">
              Tip: Try searching{' '}
              <button
                type="button"
                onClick={() => {
                  setQuery('AJAY-7042');
                  const found = reservations.filter((r) => r.id === 'AJAY-7042');
                  setMatches(found);
                  setHasSearched(true);
                }}
                className="font-semibold text-[#D95D24] hover:underline cursor-pointer"
              >
                AJAY-7042
              </button>{' '}
              to preview an active family reservation.
            </p>
          )}

          {hasSearched && matches.length === 0 && (
            <div className="p-6 bg-white border border-[#E6E0D8] rounded-lg text-center">
              <p className="font-display font-bold text-[#1A1817]">
                No reservation found
              </p>
              <p className="text-sm text-[#6C655D] mt-1">
                Please double-check your booking reference or 10-digit mobile number.
              </p>
            </div>
          )}

          {matches.map((booking) => (
            <div
              key={booking.id}
              className="bg-white border border-[#E6E0D8] rounded-lg p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#E6E0D8]">
                <div>
                  <span className="font-display text-xl font-bold text-[#1A1817] tabular-nums">
                    {booking.id}
                  </span>
                  <p className="text-sm text-[#6C655D]">
                    {booking.guestName} · +91 {booking.phone}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold ${
                    booking.status === 'Cancelled'
                      ? 'text-[#C62828]'
                      : booking.status === 'Seated'
                        ? 'text-[#D95D24]'
                        : 'text-[#2E7D32]'
                  }`}
                >
                  {booking.status}
                </span>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-[#6C655D]">Date &amp; Slot</dt>
                  <dd className="font-semibold text-[#1A1817] tabular-nums mt-0.5">
                    {formatReadableDate(booking.date)} · {booking.timeSlot}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6C655D]">Party &amp; Seating</dt>
                  <dd className="font-semibold text-[#1A1817] mt-0.5">
                    {booking.partySize} Guests ·{' '}
                    {
                      SEATING_OPTIONS.find((s) => s.id === booking.seatingPreference)
                        ?.title
                    }
                  </dd>
                </div>
              </dl>

              {booking.preOrderedItems.length > 0 && (
                <div className="pt-3 border-t border-[#E6E0D8]">
                  <p className="text-xs font-semibold text-[#6C655D] mb-2">
                    Pre-Selected Dishes
                  </p>
                  <ul className="space-y-1 text-xs">
                    {booking.preOrderedItems.map((item) => (
                      <li
                        key={item.dishId}
                        className="flex items-center justify-between"
                      >
                        <span className="inline-flex items-center gap-1.5 text-[#1A1817]">
                          <DietaryMark isVeg={item.isVeg} size="sm" />
                          {item.quantity}x {item.name}
                        </span>
                        <span className="font-semibold tabular-nums">
                          ₹{item.price * item.quantity}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-3 border-t border-[#E6E0D8] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => downloadBookingPassImage(booking)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#E6E0D8] text-xs font-semibold text-[#1A1817] hover:bg-[#FAF8F5] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#E6E0D8] text-xs font-semibold text-[#1A1817] hover:bg-[#FAF8F5] cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print
                  </button>
                  <a
                    href={buildWhatsAppConfirmationUrl(booking)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#2E7D32] text-white text-xs font-semibold hover:bg-[#256628]"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                </div>

                {booking.status === 'Confirmed' && (
                  confirmCancelId === booking.id ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onCancelReservation(booking.id);
                          setConfirmCancelId(null);
                        }}
                        className="px-3 py-1.5 rounded bg-[#C62828] text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(null)}
                        className="text-xs text-[#6C655D] hover:text-[#1A1817] cursor-pointer"
                      >
                        Keep
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmCancelId(booking.id)}
                      className="text-xs font-semibold text-[#C62828] hover:underline cursor-pointer"
                    >
                      Cancel Booking
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
