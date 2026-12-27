import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Download,
  Minus,
  Plus,
  Printer,
  Share2,
  Trash2,
  Users,
} from 'lucide-react';
import {
  DietaryTag,
  DiningType,
  Occasion,
  PreOrderedItem,
  QuickReservePreset,
  Reservation,
  SeatingPreference,
  TimeSlot,
} from '../types/reservation';
import {
  DIETARY_TAG_OPTIONS,
  OCCASIONS,
  RESTAURANT_INFO,
  SEATING_OPTIONS,
  TIME_SLOTS,
} from '../data/restaurantData';
import {
  buildWhatsAppConfirmationUrl,
  downloadBookingPassImage,
  formatReadableDate,
  getSeatsRemaining,
  getTodayISO,
} from '../lib/reservationStore';
import { DietaryMark } from './DietaryMark';

interface BookingEngineProps {
  reservations: Reservation[];
  quickPreset: QuickReservePreset | null;
  preOrderedItems: PreOrderedItem[];
  onUpdatePreOrderQty: (dishId: string, delta: number) => void;
  onClearPreOrder: () => void;
  onCreateReservation: (
    data: Omit<Reservation, 'id' | 'createdAt' | 'status' | 'tableNumber'>
  ) => Reservation;
  onOpenLookup: (prefillId?: string) => void;
  onScrollToMenu: () => void;
}

const STEPS = [
  { number: 1, title: 'Dining Type' },
  { number: 2, title: 'Time Slot' },
  { number: 3, title: 'Seating' },
  { number: 4, title: 'Guest Details' },
  { number: 5, title: 'Confirmed' },
];

export function BookingEngine({
  reservations,
  quickPreset,
  preOrderedItems,
  onUpdatePreOrderQty,
  onClearPreOrder,
  onCreateReservation,
  onOpenLookup,
  onScrollToMenu,
}: BookingEngineProps) {
  const today = getTodayISO();
  const [step, setStep] = useState(1);
  const [diningType, setDiningType] = useState<DiningType>('family');
  const [date, setDate] = useState(today);
  const [partySize, setPartySize] = useState(4);
  const [timeSlot, setTimeSlot] = useState<TimeSlot>('7:30 PM');
  const [seatingPreference, setSeatingPreference] =
    useState<SeatingPreference>('main-hall');
  const [dietaryTags, setDietaryTags] = useState<DietaryTag[]>(['mixed']);
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [occasion, setOccasion] = useState<Occasion>('Family Dinner');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmedReservation, setConfirmedReservation] =
    useState<Reservation | null>(null);

  useEffect(() => {
    if (!quickPreset) return;
    setDate(quickPreset.date);
    setTimeSlot(quickPreset.timeSlot);
    setPartySize(quickPreset.partySize);
    setDiningType(quickPreset.partySize >= 9 ? 'group' : 'family');
    if (quickPreset.seatingPreference) {
      setSeatingPreference(quickPreset.seatingPreference);
    }
    setConfirmedReservation(null);
    setErrorMessage('');
    setStep(quickPreset.seatingPreference ? 2 : 1);
  }, [quickPreset]);

  const handleDiningTypeChange = (type: DiningType) => {
    setDiningType(type);
    if (type === 'family' && partySize > 8) setPartySize(4);
    if (type === 'group' && partySize < 9) setPartySize(10);
  };

  const toggleDietaryTag = (tag: DietaryTag) => {
    setDietaryTags((prev) => {
      if (tag === 'veg-only') {
        const withoutMixed = prev.filter((t) => t !== 'mixed');
        return withoutMixed.includes('veg-only')
          ? withoutMixed.filter((t) => t !== 'veg-only')
          : [...withoutMixed, 'veg-only'];
      }
      if (tag === 'mixed') {
        const withoutVeg = prev.filter((t) => t !== 'veg-only');
        return withoutVeg.includes('mixed')
          ? withoutVeg.filter((t) => t !== 'mixed')
          : [...withoutVeg, 'mixed'];
      }
      return prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag];
    });
  };

  const preOrderTotal = preOrderedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const selectedSeatingObj = SEATING_OPTIONS.find(
    (s) => s.id === seatingPreference
  )!;

  const remainingForSelectedSlot = getSeatsRemaining(reservations, date, timeSlot);

  const handleNext = () => {
    setErrorMessage('');
    if (step === 2 && remainingForSelectedSlot < partySize) {
      setErrorMessage(
        `Only ${remainingForSelectedSlot} seats remain at ${timeSlot}. Please pick another slot or reduce party size.`
      );
      return;
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const cleanName = guestName.trim();
    const cleanPhone = phone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setErrorMessage('Please enter your full name for the table booking.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setErrorMessage(
        'Please enter a valid 10-digit Indian mobile number starting with 6–9.'
      );
      return;
    }
    if (remainingForSelectedSlot < partySize) {
      setErrorMessage(
        `Only ${remainingForSelectedSlot} seats remain for ${timeSlot}. Please return to Step 2 and pick another evening slot.`
      );
      return;
    }

    const finalTags: DietaryTag[] =
      dietaryTags.length > 0 ? dietaryTags : ['mixed'];

    const booking = onCreateReservation({
      date,
      timeSlot,
      diningType,
      partySize,
      seatingPreference,
      dietaryTags: finalTags,
      guestName: cleanName,
      phone: cleanPhone,
      occasion,
      specialInstructions: specialInstructions.trim(),
      preOrderedItems: [...preOrderedItems],
    });

    setConfirmedReservation(booking);
    setStep(5);
  };

  const handleStartNewBooking = () => {
    setConfirmedReservation(null);
    setGuestName('');
    setPhone('');
    setSpecialInstructions('');
    setErrorMessage('');
    setStep(1);
    onClearPreOrder();
  };

  return (
    <section id="booking" className="py-16 md:py-24 bg-[#FAF8F5] border-b border-[#E6E0D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="no-print max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D95D24]">
            Dinner Reservations · 7:00 PM – 10:00 PM
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1A1817] text-balance">
            Book Your Evening Table
          </h2>
          <p className="mt-3 text-[#6C655D] text-base leading-relaxed">
            Reserve in under a minute for family dinners, birthday gatherings, or quick NH-48 / BH Road stopovers in Kyathsandra.
          </p>
        </div>

        {/* Clean horizontal step indicator */}
        <ol
          className="no-print mt-10 grid grid-cols-5 border-b border-[#E6E0D8]"
          aria-label="Booking steps"
        >
          {STEPS.map((s) => {
            const isCurrent = step === s.number;
            const isComplete = step > s.number;
            const canJump =
              s.number < step && step !== 5;
            return (
              <li key={s.number} className="min-w-0">
                <button
                  type="button"
                  disabled={!canJump}
                  onClick={() => canJump && setStep(s.number)}
                  className={`w-full text-left pb-3.5 border-b-2 transition-colors ${
                    isCurrent
                      ? 'border-[#D95D24] text-[#1A1817]'
                      : isComplete
                        ? 'border-[#2E7D32] text-[#2E7D32] cursor-pointer'
                        : 'border-transparent text-[#6C655D]'
                  }`}
                >
                  <span className="block text-xs font-semibold tabular-nums">
                    0{s.number}
                  </span>
                  <span className="block text-xs sm:text-sm font-semibold truncate mt-0.5">
                    {s.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Main 2-column layout: Form + Live Summary */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Interactive step panel */}
          <div className={step === 5 ? 'lg:col-span-12' : 'lg:col-span-8'}>
            {step === 1 && (
              <div className="bg-white border border-[#E6E0D8] rounded-lg p-6 sm:p-8 space-y-8">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#1A1817]">
                    Choose dining group size
                  </h3>
                  <p className="text-sm text-[#6C655D] mt-1">
                    Select a standard family table or reserve a joined layout for larger groups.
                  </p>
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => handleDiningTypeChange('family')}
                      className={`text-left p-5 rounded-lg border transition-colors cursor-pointer ${
                        diningType === 'family'
                          ? 'border-[#D95D24] bg-[#D95D24]/5'
                          : 'border-[#E6E0D8] bg-[#FAF8F5]/60 hover:border-[#1A1817]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-[#1A1817]">
                          Standard Family Table
                        </span>
                        <Users className="w-4 h-4 text-[#D95D24] shrink-0" />
                      </div>
                      <p className="text-sm font-semibold text-[#D95D24] mt-1 tabular-nums">
                        1–8 Guests
                      </p>
                      <p className="text-sm text-[#6C655D] mt-2 leading-relaxed">
                        Ideal for couples, families with children, and small friend circles.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDiningTypeChange('group')}
                      className={`text-left p-5 rounded-lg border transition-colors cursor-pointer ${
                        diningType === 'group'
                          ? 'border-[#D95D24] bg-[#D95D24]/5'
                          : 'border-[#E6E0D8] bg-[#FAF8F5]/60 hover:border-[#1A1817]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-[#1A1817]">
                          Group / Highway Traveler Table
                        </span>
                        <Users className="w-4 h-4 text-[#D95D24] shrink-0" />
                      </div>
                      <p className="text-sm font-semibold text-[#D95D24] mt-1 tabular-nums">
                        9–20 Guests
                      </p>
                      <p className="text-sm text-[#6C655D] mt-2 leading-relaxed">
                        Joined tables with coordinated kitchen service for larger groups and road trips.
                      </p>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#E6E0D8]">
                  <label className="block">
                    <span className="block text-sm font-semibold text-[#1A1817] mb-2">
                      Dinner Date
                    </span>
                    <input
                      type="date"
                      min={today}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-md border border-[#E6E0D8] bg-white text-sm font-medium text-[#1A1817] tabular-nums focus:border-[#D95D24] focus:outline-none"
                    />
                  </label>

                  <div>
                    <span className="block text-sm font-semibold text-[#1A1817] mb-2">
                      Number of Guests
                    </span>
                    <div className="flex items-center gap-3 h-11">
                      <button
                        type="button"
                        onClick={() =>
                          setPartySize((n) =>
                            Math.max(diningType === 'family' ? 1 : 9, n - 1)
                          )
                        }
                        aria-label="Decrease guests"
                        className="w-11 h-11 inline-flex items-center justify-center rounded-md border border-[#E6E0D8] bg-white hover:bg-[#FAF8F5] text-[#1A1817] cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="flex-1 text-center font-display text-lg font-bold text-[#1A1817] tabular-nums">
                        {partySize} {partySize === 1 ? 'Guest' : 'Guests'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setPartySize((n) =>
                            Math.min(diningType === 'family' ? 8 : 20, n + 1)
                          )
                        }
                        aria-label="Increase guests"
                        className="w-11 h-11 inline-flex items-center justify-center rounded-md border border-[#E6E0D8] bg-white hover:bg-[#FAF8F5] text-[#1A1817] cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#D95D24] hover:bg-[#BF4E1B] text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Continue to Time Slots
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="bg-white border border-[#E6E0D8] rounded-lg p-6 sm:p-8 space-y-6">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#1A1817]">
                    Select your evening check-in slot
                  </h3>
                  <p className="text-sm text-[#6C655D] mt-1 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#D95D24] shrink-0" />
                    <span>
                      Strictly evening dinner service: 7:00 PM – 10:00 PM. Last kitchen order at{' '}
                      <strong className="text-[#1A1817]">9:45 PM</strong>, closing at{' '}
                      <strong className="text-[#1A1817]">10:00 PM</strong>.
                    </span>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {TIME_SLOTS.map((slot) => {
                    const remaining = getSeatsRemaining(
                      reservations,
                      date,
                      slot.value
                    );
                    const unavailable = remaining < partySize;
                    const isSelected = timeSlot === slot.value;
                    return (
                      <button
                        key={slot.value}
                        type="button"
                        disabled={unavailable}
                        onClick={() => {
                          setTimeSlot(slot.value);
                          setErrorMessage('');
                        }}
                        className={`text-left p-4 rounded-lg border transition-colors ${
                          unavailable
                            ? 'border-[#E6E0D8] bg-[#FAF8F5] text-[#6C655D] opacity-60 cursor-not-allowed'
                            : isSelected
                              ? 'border-[#D95D24] bg-[#D95D24]/5 cursor-pointer'
                              : 'border-[#E6E0D8] bg-white hover:border-[#1A1817]/30 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-display text-lg font-bold text-[#1A1817] tabular-nums">
                            {slot.label}
                          </span>
                          <span
                            className={`text-xs font-medium tabular-nums ${
                              unavailable
                                ? 'text-[#C62828]'
                                : remaining <= 12
                                  ? 'text-[#D95D24]'
                                  : 'text-[#2E7D32]'
                            }`}
                          >
                            {unavailable ? 'Full' : `${remaining} seats left`}
                          </span>
                        </div>
                        <p className="text-xs text-[#6C655D] mt-1.5">
                          {slot.note}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {errorMessage && (
                  <p className="text-sm font-medium text-[#C62828]" role="alert">
                    {errorMessage}
                  </p>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-[#E6E0D8]">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#1A1817] hover:text-[#D95D24] cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#D95D24] hover:bg-[#BF4E1B] text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Continue to Seating
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="bg-white border border-[#E6E0D8] rounded-lg p-6 sm:p-8 space-y-8">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#1A1817]">
                    Choose seating zone
                  </h3>
                  <div className="mt-4 space-y-3">
                    {SEATING_OPTIONS.map((option) => {
                      const selected = seatingPreference === option.id;
                      return (
                        <label
                          key={option.id}
                          className={`flex items-start gap-3.5 p-4 rounded-lg border cursor-pointer transition-colors ${
                            selected
                              ? 'border-[#D95D24] bg-[#D95D24]/5'
                              : 'border-[#E6E0D8] bg-[#FAF8F5]/40 hover:border-[#1A1817]/30'
                          }`}
                        >
                          <input
                            type="radio"
                            name="seatingPreference"
                            checked={selected}
                            onChange={() => setSeatingPreference(option.id)}
                            className="mt-1 accent-[#D95D24] w-4 h-4 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <span className="font-display font-bold text-[#1A1817]">
                                {option.title}
                              </span>
                              <span className="text-xs font-medium text-[#6C655D]">
                                {option.capacityNote}
                              </span>
                            </div>
                            <p className="text-sm text-[#6C655D] mt-1 leading-relaxed">
                              {option.description}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-6 border-t border-[#E6E0D8]">
                  <h3 className="font-display text-lg font-bold text-[#1A1817]">
                    Table dietary preference
                  </h3>
                  <p className="text-sm text-[#6C655D] mt-1">
                    Helps our kitchen prepare separate serving ware and spice levels before you arrive.
                  </p>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {DIETARY_TAG_OPTIONS.map((tag) => {
                      const active = dietaryTags.includes(tag.id);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => toggleDietaryTag(tag.id)}
                          aria-pressed={active}
                          className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#1A1817] bg-[#1E1C1A] text-[#FAF8F5]'
                              : 'border-[#E6E0D8] bg-white text-[#1A1817] hover:border-[#1A1817]/40'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {tag.id === 'veg-only' && <DietaryMark isVeg size="sm" />}
                            {tag.id === 'mixed' && (
                              <span className="inline-flex items-center gap-1">
                                <DietaryMark isVeg size="sm" />
                                <DietaryMark isVeg={false} size="sm" />
                              </span>
                            )}
                            <span className="text-sm font-semibold">
                              {tag.label}
                            </span>
                          </div>
                          <p
                            className={`text-xs mt-1.5 leading-snug ${
                              active ? 'text-[#D9D2C8]' : 'text-[#6C655D]'
                            }`}
                          >
                            {tag.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#E6E0D8]">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#1A1817] hover:text-[#D95D24] cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#D95D24] hover:bg-[#BF4E1B] text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Continue to Guest Details
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <form
                onSubmit={handleSubmit}
                className="bg-white border border-[#E6E0D8] rounded-lg p-6 sm:p-8 space-y-6"
              >
                <div>
                  <h3 className="font-display text-xl font-bold text-[#1A1817]">
                    Guest details &amp; confirmation
                  </h3>
                  <p className="text-sm text-[#6C655D] mt-1">
                    Your booking ID is generated immediately and saved for lookup at the host desk.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label className="block">
                    <span className="block text-sm font-semibold text-[#1A1817] mb-1.5">
                      Full Name *
                    </span>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g., Suresh Kulkarni"
                      className="w-full h-11 px-3.5 rounded-md border border-[#E6E0D8] bg-white text-sm text-[#1A1817] focus:border-[#D95D24] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-sm font-semibold text-[#1A1817] mb-1.5">
                      Mobile Number (+91) *
                    </span>
                    <div className="flex">
                      <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-[#E6E0D8] bg-[#FAF8F5] text-sm font-semibold text-[#6C655D] tabular-nums">
                        +91
                      </span>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        inputMode="numeric"
                        value={phone}
                        onChange={(e) =>
                          setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                        }
                        placeholder="9845012345"
                        className="w-full h-11 px-3.5 rounded-r-md border border-[#E6E0D8] bg-white text-sm text-[#1A1817] tabular-nums focus:border-[#D95D24] focus:outline-none"
                      />
                    </div>
                  </label>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-[#1A1817] mb-2">
                    Occasion
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {OCCASIONS.map((occ) => (
                      <button
                        key={occ}
                        type="button"
                        onClick={() => setOccasion(occ)}
                        className={`px-3 py-2.5 text-xs sm:text-sm font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap truncate ${
                          occasion === occ
                            ? 'border-[#1E1C1A] bg-[#1E1C1A] text-[#FAF8F5]'
                            : 'border-[#E6E0D8] bg-white text-[#1A1817] hover:border-[#1A1817]/40'
                        }`}
                      >
                        {occ}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block">
                  <span className="block text-sm font-semibold text-[#1A1817] mb-1.5">
                    Special Instructions (Optional)
                  </span>
                  <textarea
                    rows={3}
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="High chair needed, mild spice for elders, parking for tempo traveller, birthday cake drop..."
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#E6E0D8] bg-white text-sm text-[#1A1817] focus:border-[#D95D24] focus:outline-none resize-none"
                  />
                </label>

                {errorMessage && (
                  <p className="text-sm font-medium text-[#C62828]" role="alert">
                    {errorMessage}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E6E0D8]">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#1A1817] hover:text-[#D95D24] cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-md bg-[#D95D24] hover:bg-[#BF4E1B] text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Confirm Dinner Table
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}

            {step === 5 && confirmedReservation && (
              <div className="max-w-3xl mx-auto">
                {/* Printable Confirmation Pass */}
                <div className="print-only-pass bg-white border border-[#E6E0D8] rounded-lg overflow-hidden shadow-sm">
                  <div className="bg-[#1E1C1A] text-[#FAF8F5] px-6 sm:px-8 py-6 flex flex-wrap items-start justify-between gap-4 border-b-4 border-[#D95D24]">
                    <div>
                      <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#8FD194] uppercase tracking-wider">
                        <CheckCircle2 className="w-4 h-4" />
                        Table Confirmed
                      </p>
                      <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight">
                        AJAY HOTEL
                      </h3>
                      <p className="text-sm text-[#D9D2C8] mt-1">
                        {RESTAURANT_INFO.area} · Veg &amp; Non-Veg Dinner Pass
                      </p>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-xs font-semibold text-[#D9D2C8] uppercase tracking-wider">
                        Booking ID
                      </p>
                      <p className="font-display text-3xl font-extrabold text-[#F5A882] tabular-nums mt-0.5">
                        {confirmedReservation.id}
                      </p>
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 space-y-6">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-5 gap-x-6">
                      <div>
                        <p className="text-xs font-semibold text-[#6C655D] uppercase">Guest</p>
                        <p className="text-base font-bold text-[#1A1817] mt-1">
                          {confirmedReservation.guestName}
                        </p>
                        <p className="text-xs text-[#6C655D] tabular-nums">
                          +91 {confirmedReservation.phone}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#6C655D] uppercase">Date</p>
                        <p className="text-base font-bold text-[#1A1817] mt-1 tabular-nums">
                          {formatReadableDate(confirmedReservation.date)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#6C655D] uppercase">Check-in Slot</p>
                        <p className="text-base font-bold text-[#D95D24] mt-1 tabular-nums">
                          {confirmedReservation.timeSlot}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#6C655D] uppercase">Party Size</p>
                        <p className="text-base font-bold text-[#1A1817] mt-1 tabular-nums">
                          {confirmedReservation.partySize} Guests
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#6C655D] uppercase">Seating</p>
                        <p className="text-base font-bold text-[#1A1817] mt-1">
                          {SEATING_OPTIONS.find(
                            (s) => s.id === confirmedReservation.seatingPreference
                          )?.title}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#6C655D] uppercase">Occasion</p>
                        <p className="text-base font-bold text-[#1A1817] mt-1">
                          {confirmedReservation.occasion}
                        </p>
                      </div>
                    </div>

                    {confirmedReservation.preOrderedItems.length > 0 && (
                      <div className="pt-5 border-t border-[#E6E0D8]">
                        <p className="text-xs font-semibold text-[#6C655D] uppercase mb-3">
                          Pre-Selected Dishes (Pay at Table)
                        </p>
                        <ul className="space-y-2">
                          {confirmedReservation.preOrderedItems.map((item) => (
                            <li
                              key={item.dishId}
                              className="flex items-center justify-between text-sm"
                            >
                              <span className="inline-flex items-center gap-2 text-[#1A1817]">
                                <DietaryMark isVeg={item.isVeg} size="sm" />
                                <span className="font-medium tabular-nums">
                                  {item.quantity}x
                                </span>{' '}
                                {item.name}
                              </span>
                              <span className="font-semibold text-[#1A1817] tabular-nums">
                                ₹{item.price * item.quantity}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="pt-5 border-t border-[#E6E0D8] text-xs text-[#6C655D] flex flex-wrap items-center justify-between gap-2">
                      <span>{RESTAURANT_INFO.fullAddress}</span>
                      <span>Call: {RESTAURANT_INFO.phoneDisplay}</span>
                    </div>
                  </div>
                </div>

                {/* Actions under pass */}
                <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => downloadBookingPassImage(confirmedReservation)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#1E1C1A] hover:bg-[#322E2A] text-[#FAF8F5] text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      Download Pass
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-[#E6E0D8] bg-white hover:bg-[#FAF8F5] text-[#1A1817] text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      Print
                    </button>
                    <a
                      href={buildWhatsAppConfirmationUrl(confirmedReservation)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#2E7D32] hover:bg-[#256628] text-white text-sm font-semibold transition-colors"
                    >
                      <Share2 className="w-4 h-4" />
                      Share on WhatsApp
                    </a>
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    <button
                      type="button"
                      onClick={() => onOpenLookup(confirmedReservation.id)}
                      className="font-semibold text-[#D95D24] hover:underline cursor-pointer"
                    >
                      Manage / Cancel Booking
                    </button>
                    <button
                      type="button"
                      onClick={handleStartNewBooking}
                      className="font-medium text-[#6C655D] hover:text-[#1A1817] cursor-pointer"
                    >
                      Book Another
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right: Live Booking Summary (Steps 1–4) */}
          {step < 5 && (
            <aside className="no-print lg:col-span-4 bg-white border border-[#E6E0D8] rounded-lg p-6 lg:sticky lg:top-24">
              <h3 className="font-display text-lg font-bold text-[#1A1817] pb-4 border-b border-[#E6E0D8]">
                Reservation Summary
              </h3>

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6C655D]">Date</dt>
                  <dd className="font-semibold text-[#1A1817] tabular-nums text-right">
                    {formatReadableDate(date)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6C655D]">Time Slot</dt>
                  <dd className="font-semibold text-[#D95D24] tabular-nums">
                    {timeSlot}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6C655D]">Party Size</dt>
                  <dd className="font-semibold text-[#1A1817] tabular-nums">
                    {partySize} {partySize === 1 ? 'Guest' : 'Guests'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6C655D]">Seating</dt>
                  <dd className="font-semibold text-[#1A1817] text-right">
                    {selectedSeatingObj.title}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6C655D]">Dietary</dt>
                  <dd className="font-medium text-[#1A1817] text-right">
                    {dietaryTags.length > 0
                      ? dietaryTags
                          .map((t) =>
                            t === 'veg-only'
                              ? 'Veg Only'
                              : t === 'mixed'
                                ? 'Mixed'
                                : 'Mild / Jain'
                          )
                          .join(', ')
                      : 'Mixed'}
                  </dd>
                </div>
              </dl>

              {/* Pre-selected dishes section */}
              <div className="mt-6 pt-5 border-t border-[#E6E0D8]">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h4 className="text-sm font-bold text-[#1A1817]">
                    Pre-Selected Dishes
                  </h4>
                  <button
                    type="button"
                    onClick={onScrollToMenu}
                    className="text-xs font-semibold text-[#D95D24] hover:underline cursor-pointer"
                  >
                    {preOrderedItems.length > 0 ? 'Add more' : 'Browse menu'}
                  </button>
                </div>

                {preOrderedItems.length === 0 ? (
                  <p className="text-xs text-[#6C655D] leading-relaxed">
                    Optional: select starters, biryani, or breads from our menu below so our kitchen starts cooking closer to your slot.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {preOrderedItems.map((item) => (
                      <div
                        key={item.dishId}
                        className="flex items-center justify-between gap-2 text-sm"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <DietaryMark isVeg={item.isVeg} size="sm" />
                            <span className="font-medium text-[#1A1817] truncate">
                              {item.name}
                            </span>
                          </div>
                          <span className="text-xs text-[#6C655D] tabular-nums pl-5">
                            ₹{item.price * item.quantity}
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onUpdatePreOrderQty(item.dishId, -1)}
                            aria-label={`Remove one ${item.name}`}
                            className="w-6 h-6 inline-flex items-center justify-center rounded border border-[#E6E0D8] hover:bg-[#FAF8F5] text-[#1A1817] cursor-pointer"
                          >
                            {item.quantity === 1 ? (
                              <Trash2 className="w-3 h-3 text-[#C62828]" />
                            ) : (
                              <Minus className="w-3 h-3" />
                            )}
                          </button>
                          <span className="w-5 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdatePreOrderQty(item.dishId, 1)}
                            aria-label={`Add one ${item.name}`}
                            className="w-6 h-6 inline-flex items-center justify-center rounded border border-[#E6E0D8] hover:bg-[#FAF8F5] text-[#1A1817] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                    <div className="pt-3 border-t border-[#E6E0D8] flex justify-between text-sm font-bold text-[#1A1817]">
                      <span>Estimated Food Total</span>
                      <span className="tabular-nums">₹{preOrderTotal}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-[#E6E0D8] text-xs text-[#6C655D] space-y-1">
                <p>No online deposit needed. Settle bill after dinner.</p>
                <p>
                  Already booked?{' '}
                  <button
                    type="button"
                    onClick={() => onOpenLookup()}
                    className="font-semibold text-[#1A1817] underline underline-offset-2 hover:text-[#D95D24] cursor-pointer"
                  >
                    Manage or cancel reservation
                  </button>
                </p>
              </div>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
