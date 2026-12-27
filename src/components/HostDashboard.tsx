import { Fragment, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Download,
  Plus,
  Search,
  Utensils,
} from 'lucide-react';
import {
  Reservation,
  ReservationStatus,
  SeatingPreference,
  TimeSlot,
} from '../types/reservation';
import { SEATING_OPTIONS, TIME_SLOTS } from '../data/restaurantData';
import { formatReadableDate, getTodayISO } from '../lib/reservationStore';
import { DietaryMark } from './DietaryMark';

interface HostDashboardProps {
  reservations: Reservation[];
  onUpdateStatus: (id: string, status: ReservationStatus) => void;
  onUpdateTable: (id: string, tableNumber: string) => void;
  onAddWalkIn: (
    data: Omit<Reservation, 'id' | 'createdAt' | 'status' | 'tableNumber'>
  ) => void;
  onBackToGuest: () => void;
}

const STATUSES: ReservationStatus[] = [
  'Confirmed',
  'Seated',
  'Completed',
  'Cancelled',
];

export function HostDashboard({
  reservations,
  onUpdateStatus,
  onUpdateTable,
  onAddWalkIn,
  onBackToGuest,
}: HostDashboardProps) {
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [slotFilter, setSlotFilter] = useState<TimeSlot | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showWalkIn, setShowWalkIn] = useState(false);

  // Walk-in form state
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [walkInSlot, setWalkInSlot] = useState<TimeSlot>('7:30 PM');
  const [walkInGuests, setWalkInGuests] = useState(4);
  const [walkInSeating, setWalkInSeating] = useState<SeatingPreference>('main-hall');
  const [walkInVegOnly, setWalkInVegOnly] = useState(false);

  const dateReservations = reservations.filter((r) => r.date === selectedDate);

  const filtered = dateReservations
    .filter((r) => (slotFilter === 'all' ? true : r.timeSlot === slotFilter))
    .filter((r) => (statusFilter === 'all' ? true : r.status === statusFilter))
    .filter((r) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        r.guestName.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.phone.includes(q)
      );
    })
    .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));

  const activeBookings = dateReservations.filter((r) => r.status !== 'Cancelled');
  const totalGuests = activeBookings.reduce((sum, r) => sum + r.partySize, 0);
  const vegTables = activeBookings.filter((r) =>
    r.dietaryTags.includes('veg-only')
  ).length;
  const totalPreOrderedDishes = activeBookings.reduce(
    (sum, r) =>
      sum + r.preOrderedItems.reduce((dSum, item) => dSum + item.quantity, 0),
    0
  );

  const handleWalkInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInName.trim()) return;
    onAddWalkIn({
      date: selectedDate,
      timeSlot: walkInSlot,
      diningType: walkInGuests >= 9 ? 'group' : 'family',
      partySize: walkInGuests,
      seatingPreference: walkInSeating,
      dietaryTags: walkInVegOnly ? ['veg-only'] : ['mixed'],
      guestName: walkInName.trim(),
      phone: walkInPhone.replace(/\D/g, '').slice(0, 10) || '0000000000',
      occasion: 'Family Dinner',
      specialInstructions: 'Added via Host Desk walk-in',
      preOrderedItems: [],
    });
    setWalkInName('');
    setWalkInPhone('');
    setShowWalkIn(false);
  };

  const exportCsv = () => {
    const header = [
      'Booking ID',
      'Date',
      'Time Slot',
      'Guest Name',
      'Phone',
      'Party Size',
      'Seating',
      'Dietary',
      'Status',
      'Table',
      'Pre-Ordered Dishes',
    ];
    const rows = filtered.map((r) => [
      r.id,
      r.date,
      r.timeSlot,
      `"${r.guestName.replace(/"/g, '""')}"`,
      `"+91 ${r.phone}"`,
      r.partySize,
      r.seatingPreference,
      `"${r.dietaryTags.join(', ')}"`,
      r.status,
      r.tableNumber ?? '',
      `"${r.preOrderedItems.map((i) => `${i.quantity}x ${i.name}`).join('; ')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ajay-hotel-reservations-${selectedDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#FAF8F5] py-10 md:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Dashboard header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E6E0D8]">
          <div>
            <button
              type="button"
              onClick={onBackToGuest}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6C655D] hover:text-[#D95D24] mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Guest Booking Site
            </button>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#1A1817]">
              Host Desk &amp; Evening Board
            </h1>
            <p className="text-sm text-[#6C655D] mt-1">
              Live dinner service dashboard · {formatReadableDate(selectedDate)} · 7:00 PM – 10:00 PM
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-10 px-3 rounded-md border border-[#E6E0D8] bg-white text-sm font-medium text-[#1A1817] tabular-nums"
              aria-label="Filter reservations by date"
            />
            <button
              type="button"
              onClick={exportCsv}
              className="h-10 inline-flex items-center gap-1.5 px-4 rounded-md border border-[#E6E0D8] bg-white hover:bg-[#F3EFE9] text-sm font-semibold text-[#1A1817] cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => setShowWalkIn((prev) => !prev)}
              className="h-10 inline-flex items-center gap-1.5 px-4 rounded-md bg-[#D95D24] hover:bg-[#BF4E1B] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Walk-In
            </button>
          </div>
        </div>

        {/* Walk-in inline form */}
        {showWalkIn && (
          <form
            onSubmit={handleWalkInSubmit}
            className="bg-white border border-[#D95D24]/40 rounded-lg p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
          >
            <label className="block lg:col-span-2">
              <span className="text-xs font-semibold text-[#6C655D] block mb-1">
                Guest Name *
              </span>
              <input
                type="text"
                required
                value={walkInName}
                onChange={(e) => setWalkInName(e.target.value)}
                placeholder="Walk-in family name"
                className="w-full h-10 px-3 rounded-md border border-[#E6E0D8] text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#6C655D] block mb-1">
                Mobile
              </span>
              <input
                type="tel"
                value={walkInPhone}
                onChange={(e) =>
                  setWalkInPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                }
                placeholder="98450..."
                className="w-full h-10 px-3 rounded-md border border-[#E6E0D8] text-sm tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#6C655D] block mb-1">
                Time Slot
              </span>
              <select
                value={walkInSlot}
                onChange={(e) => setWalkInSlot(e.target.value as TimeSlot)}
                className="w-full h-10 px-2.5 rounded-md border border-[#E6E0D8] text-sm bg-white tabular-nums"
              >
                {TIME_SLOTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#6C655D] block mb-1">
                Guests
              </span>
              <input
                type="number"
                min={1}
                max={20}
                value={walkInGuests}
                onChange={(e) => setWalkInGuests(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-md border border-[#E6E0D8] text-sm tabular-nums"
              />
            </label>
            <button
              type="submit"
              className="h-10 px-4 rounded-md bg-[#1E1C1A] text-white text-sm font-semibold hover:bg-[#322E2A] cursor-pointer"
            >
              Save Table
            </button>
            <div className="sm:col-span-2 lg:col-span-6 flex flex-wrap items-center gap-4 pt-1 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <span className="font-semibold text-[#6C655D]">Seating:</span>
                <select
                  value={walkInSeating}
                  onChange={(e) =>
                    setWalkInSeating(e.target.value as SeatingPreference)
                  }
                  className="h-8 px-2 rounded border border-[#E6E0D8] bg-white text-xs"
                >
                  {SEATING_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={walkInVegOnly}
                  onChange={(e) => setWalkInVegOnly(e.target.checked)}
                  className="accent-[#2E7D32]"
                />
                <span className="font-medium text-[#1A1817]">Veg Only Table</span>
              </label>
            </div>
          </form>
        )}

        {/* Evening Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E6E0D8] rounded-lg p-5">
            <p className="text-xs font-semibold text-[#6C655D]">Active Bookings</p>
            <p className="mt-1.5 font-display text-3xl font-bold text-[#1A1817] tabular-nums">
              {activeBookings.length}
            </p>
          </div>
          <div className="bg-white border border-[#E6E0D8] rounded-lg p-5">
            <p className="text-xs font-semibold text-[#6C655D]">Expected Guests</p>
            <p className="mt-1.5 font-display text-3xl font-bold text-[#D95D24] tabular-nums">
              {totalGuests}
            </p>
          </div>
          <div className="bg-white border border-[#E6E0D8] rounded-lg p-5">
            <p className="text-xs font-semibold text-[#6C655D]">Veg-Only Tables</p>
            <p className="mt-1.5 font-display text-3xl font-bold text-[#2E7D32] tabular-nums">
              {vegTables}
            </p>
          </div>
          <div className="bg-white border border-[#E6E0D8] rounded-lg p-5">
            <p className="text-xs font-semibold text-[#6C655D]">Pre-Ordered Dishes</p>
            <p className="mt-1.5 font-display text-3xl font-bold text-[#1A1817] tabular-nums">
              {totalPreOrderedDishes}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Time slot filter strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSlotFilter('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
                slotFilter === 'all'
                  ? 'bg-[#1E1C1A] text-[#FAF8F5]'
                  : 'bg-white border border-[#E6E0D8] text-[#6C655D] hover:text-[#1A1817]'
              }`}
            >
              All Slots
            </button>
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot.value}
                type="button"
                onClick={() => setSlotFilter(slot.value)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold tabular-nums whitespace-nowrap cursor-pointer ${
                  slotFilter === slot.value
                    ? 'bg-[#D95D24] text-white'
                    : 'bg-white border border-[#E6E0D8] text-[#6C655D] hover:text-[#1A1817]'
                }`}
              >
                {slot.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as ReservationStatus | 'all')
              }
              aria-label="Filter by reservation status"
              className="h-9 px-3 rounded-md border border-[#E6E0D8] bg-white text-xs font-semibold text-[#1A1817]"
            >
              <option value="all">All Statuses</option>
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <label className="relative">
              <span className="sr-only">Search reservations</span>
              <Search className="w-3.5 h-3.5 text-[#6C655D] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search guest or ID"
                className="h-9 pl-8 pr-3 rounded-md border border-[#E6E0D8] bg-white text-xs text-[#1A1817] w-48 focus:border-[#D95D24] focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* Reservation Board */}
        <div className="bg-white border border-[#E6E0D8] rounded-lg overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Utensils className="w-8 h-8 text-[#D9D2C8] mx-auto mb-3" />
              <p className="font-display font-bold text-[#1A1817]">
                No reservations match these filters
              </p>
              <p className="text-sm text-[#6C655D] mt-1">
                Switch date or time slot, or add a walk-in guest table above.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-[#E6E0D8] text-xs font-semibold text-[#6C655D]">
                    <th className="py-3.5 px-4 whitespace-nowrap">Slot / ID</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Guest</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Party &amp; Seating</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Table Type</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Table No.</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                    <th className="py-3.5 px-4 text-right whitespace-nowrap">Dishes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E0D8] text-sm">
                  {filtered.map((res) => {
                    const isExpanded = expandedId === res.id;
                    const isVegOnly = res.dietaryTags.includes('veg-only');
                    const dishCount = res.preOrderedItems.reduce(
                      (s, i) => s + i.quantity,
                      0
                    );
                    return (
                      <Fragment key={res.id}>
                        <tr className="hover:bg-[#FAF8F5]/60">
                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <p className="font-display font-bold text-[#1A1817] tabular-nums">
                              {res.timeSlot}
                            </p>
                            <p className="text-xs text-[#6C655D] tabular-nums mt-0.5">
                              {res.id}
                            </p>
                          </td>
                          <td className="py-4 px-4 align-top">
                            <p className="font-semibold text-[#1A1817]">
                              {res.guestName}
                            </p>
                            <p className="text-xs text-[#6C655D] tabular-nums mt-0.5">
                              +91 {res.phone} · {res.occasion}
                            </p>
                          </td>
                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <p className="font-semibold text-[#1A1817] tabular-nums">
                              {res.partySize} Guests
                            </p>
                            <p className="text-xs text-[#6C655D] mt-0.5">
                              {
                                SEATING_OPTIONS.find(
                                  (s) => s.id === res.seatingPreference
                                )?.title
                              }
                            </p>
                          </td>
                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1A1817]">
                              {isVegOnly ? (
                                <>
                                  <DietaryMark isVeg size="sm" />
                                  Veg Only
                                </>
                              ) : (
                                <>
                                  <DietaryMark isVeg size="sm" />
                                  <DietaryMark isVeg={false} size="sm" />
                                  Mixed
                                </>
                              )}
                            </span>
                            {res.dietaryTags.includes('jain-mild') && (
                              <span className="block text-[11px] text-[#6C655D] mt-0.5">
                                Mild / Jain request
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <input
                              type="text"
                              value={res.tableNumber ?? ''}
                              onChange={(e) =>
                                onUpdateTable(res.id, e.target.value)
                              }
                              placeholder="Assign"
                              aria-label={`Table number for ${res.guestName}`}
                              className="w-24 h-8 px-2 rounded border border-[#E6E0D8] bg-white text-xs font-semibold text-[#1A1817] tabular-nums focus:border-[#D95D24] focus:outline-none"
                            />
                          </td>
                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <select
                              value={res.status}
                              onChange={(e) =>
                                onUpdateStatus(
                                  res.id,
                                  e.target.value as ReservationStatus
                                )
                              }
                              aria-label={`Status for ${res.guestName}`}
                              className={`h-8 px-2.5 rounded border text-xs font-semibold cursor-pointer ${
                                res.status === 'Confirmed'
                                  ? 'border-[#2E7D32]/40 text-[#2E7D32] bg-[#2E7D32]/5'
                                  : res.status === 'Seated'
                                    ? 'border-[#D95D24]/40 text-[#D95D24] bg-[#D95D24]/5'
                                    : res.status === 'Cancelled'
                                      ? 'border-[#C62828]/40 text-[#C62828] bg-[#C62828]/5'
                                      : 'border-[#E6E0D8] text-[#6C655D] bg-[#FAF8F5]'
                              }`}
                            >
                              {STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedId(isExpanded ? null : res.id)
                              }
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A1817] hover:text-[#D95D24] cursor-pointer"
                            >
                              <span className="tabular-nums">
                                {dishCount > 0 ? `${dishCount} items` : 'Notes'}
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr key={`${res.id}-details`} className="bg-[#FAF8F5]">
                            <td colSpan={7} className="px-6 py-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                                <div>
                                  <p className="font-semibold text-[#1A1817] mb-2">
                                    Pre-Ordered Dishes
                                  </p>
                                  {res.preOrderedItems.length === 0 ? (
                                    <p className="text-[#6C655D]">
                                      No dishes pre-selected. Guest will order at table.
                                    </p>
                                  ) : (
                                    <ul className="space-y-1.5">
                                      {res.preOrderedItems.map((item) => (
                                        <li
                                          key={item.dishId}
                                          className="flex items-center justify-between max-w-xs"
                                        >
                                          <span className="inline-flex items-center gap-1.5 text-[#1A1817]">
                                            <DietaryMark
                                              isVeg={item.isVeg}
                                              size="sm"
                                            />
                                            <strong className="tabular-nums">
                                              {item.quantity}x
                                            </strong>{' '}
                                            {item.name}
                                          </span>
                                          <span className="font-semibold tabular-nums">
                                            ₹{item.price * item.quantity}
                                          </span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                                <div>
                                  <p className="font-semibold text-[#1A1817] mb-2">
                                    Special Notes
                                  </p>
                                  <p className="text-[#6C655D] leading-relaxed">
                                    {res.specialInstructions || 'No special instructions recorded.'}
                                  </p>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
