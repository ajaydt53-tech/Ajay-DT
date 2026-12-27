import { Reservation, ReservationStatus, TimeSlot } from '../types/reservation';
import { RESTAURANT_INFO } from '../data/restaurantData';

const STORAGE_KEY = 'ajay_hotel_reservations_v1';

export function getTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return dateStr;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function createInitialReservations(): Reservation[] {
  const today = getTodayISO();
  return [
    {
      id: 'AJAY-7042',
      createdAt: new Date().toISOString(),
      date: today,
      timeSlot: '7:30 PM',
      diningType: 'family',
      partySize: 5,
      seatingPreference: 'cozy-booth',
      dietaryTags: ['veg-only', 'jain-mild'],
      guestName: 'Raghavendra Rao',
      phone: '9845123401',
      occasion: 'Family Dinner',
      specialInstructions: 'Please keep spice mild for kids and elders.',
      preOrderedItems: [
        { dishId: 'paneer-butter-masala', name: 'Paneer Butter Masala', quantity: 2, price: 230, isVeg: true },
        { dishId: 'dal-tadka', name: 'Dal Tadka', quantity: 1, price: 150, isVeg: true },
        { dishId: 'garlic-naan', name: 'Garlic Naan', quantity: 5, price: 55, isVeg: true },
      ],
      status: 'Confirmed',
      tableNumber: 'B-02',
    },
    {
      id: 'AJAY-7108',
      createdAt: new Date().toISOString(),
      date: today,
      timeSlot: '8:00 PM',
      diningType: 'family',
      partySize: 4,
      seatingPreference: 'main-hall',
      dietaryTags: ['mixed'],
      guestName: 'Deepa Hegde',
      phone: '9900456723',
      occasion: 'Birthday',
      specialInstructions: 'Corner table preferred for a quiet celebration.',
      preOrderedItems: [
        { dishId: 'chicken-dum-biryani', name: 'Chicken Dum Biryani', quantity: 2, price: 250, isVeg: false },
        { dishId: 'tandoori-chicken', name: 'Tandoori Chicken', quantity: 1, price: 280, isVeg: false },
        { dishId: 'gobi-manchurian', name: 'Gobi Manchurian', quantity: 1, price: 160, isVeg: true },
      ],
      status: 'Confirmed',
      tableNumber: 'M-04',
    },
    {
      id: 'AJAY-7155',
      createdAt: new Date().toISOString(),
      date: today,
      timeSlot: '7:00 PM',
      diningType: 'family',
      partySize: 3,
      seatingPreference: 'quick-traveler',
      dietaryTags: ['mixed'],
      guestName: 'Karthik Shetty',
      phone: '9740118899',
      occasion: 'Highway Stopover',
      specialInstructions: 'Driving from Bengaluru to Chitradurga on NH-48.',
      preOrderedItems: [
        { dishId: 'chicken-pepper-dry', name: 'Chicken Pepper Dry', quantity: 1, price: 240, isVeg: false },
        { dishId: 'butter-roti', name: 'Butter Roti', quantity: 4, price: 35, isVeg: true },
      ],
      status: 'Seated',
      tableNumber: 'T-01',
    },
    {
      id: 'AJAY-7219',
      createdAt: new Date().toISOString(),
      date: today,
      timeSlot: '8:30 PM',
      diningType: 'group',
      partySize: 12,
      seatingPreference: 'main-hall',
      dietaryTags: ['mixed'],
      guestName: 'Manjunath Gowda',
      phone: '9880223344',
      occasion: 'Friends Meetup',
      specialInstructions: 'Joining two 6-seater tables together if available.',
      preOrderedItems: [
        { dishId: 'chicken-dum-biryani', name: 'Chicken Dum Biryani', quantity: 4, price: 250, isVeg: false },
        { dishId: 'mutton-curry', name: 'Mutton Curry', quantity: 2, price: 320, isVeg: false },
        { dishId: 'paneer-butter-masala', name: 'Paneer Butter Masala', quantity: 2, price: 230, isVeg: true },
        { dishId: 'veg-fried-rice', name: 'Veg Fried Rice', quantity: 2, price: 170, isVeg: true },
      ],
      status: 'Confirmed',
      tableNumber: 'M-07 & M-08',
    },
  ];
}

export function loadReservations(): Reservation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createInitialReservations();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return createInitialReservations();
    return parsed as Reservation[];
  } catch {
    return createInitialReservations();
  }
}

export function saveReservations(reservations: Reservation[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations));
  } catch {
    // Gracefully skip if storage quota exceeded
  }
}

export function generateBookingId(existing: Reservation[]): string {
  const existingIds = new Set(existing.map((r) => r.id));
  for (let i = 0; i < 30; i += 1) {
    const num = Math.floor(7000 + Math.random() * 2999);
    const candidate = `AJAY-${num}`;
    if (!existingIds.has(candidate)) return candidate;
  }
  return `AJAY-${Date.now().toString().slice(-4)}`;
}

export function getSeatsBookedForSlot(
  reservations: Reservation[],
  date: string,
  timeSlot: TimeSlot
): number {
  return reservations
    .filter(
      (r) =>
        r.date === date &&
        r.timeSlot === timeSlot &&
        r.status !== 'Cancelled' &&
        r.status !== 'Completed'
    )
    .reduce((sum, r) => sum + r.partySize, 0);
}

export function getSeatsRemaining(
  reservations: Reservation[],
  date: string,
  timeSlot: TimeSlot
): number {
  return Math.max(
    0,
    RESTAURANT_INFO.maxCapacityPerSlot - getSeatsBookedForSlot(reservations, date, timeSlot)
  );
}

export function updateReservationStatus(
  reservations: Reservation[],
  id: string,
  status: ReservationStatus
): Reservation[] {
  const updated = reservations.map((r) => (r.id === id ? { ...r, status } : r));
  saveReservations(updated);
  return updated;
}

export function updateReservationTable(
  reservations: Reservation[],
  id: string,
  tableNumber: string
): Reservation[] {
  const updated = reservations.map((r) => (r.id === id ? { ...r, tableNumber } : r));
  saveReservations(updated);
  return updated;
}

export function buildWhatsAppConfirmationUrl(reservation: Reservation): string {
  const dishList =
    reservation.preOrderedItems.length > 0
      ? `\nPre-selected dishes: ${reservation.preOrderedItems
          .map((d) => `${d.quantity}x ${d.name}`)
          .join(', ')}`
      : '';
  const message =
    `Namaskara Ajay Hotel Kyathsandra!\n\n` +
    `My dinner reservation is confirmed:\n` +
    `Booking ID: ${reservation.id}\n` +
    `Name: ${reservation.guestName}\n` +
    `Date: ${formatReadableDate(reservation.date)}\n` +
    `Time: ${reservation.timeSlot}\n` +
    `Guests: ${reservation.partySize}\n` +
    `Occasion: ${reservation.occasion}` +
    dishList +
    `\n\nAddress: ${RESTAURANT_INFO.fullAddress}`;
  return `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function downloadBookingPassImage(reservation: Reservation): void {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Warm ivory outer canvas
  ctx.fillStyle = '#FAF8F5';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Dark charcoal header band
  ctx.fillStyle = '#1E1C1A';
  ctx.fillRect(40, 40, 880, 148);

  // Saffron accent rule
  ctx.fillStyle = '#D95D24';
  ctx.fillRect(40, 188, 880, 6);

  // Card border
  ctx.strokeStyle = '#E6E0D8';
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, 880, 520);

  // Title inside header
  ctx.fillStyle = '#FAF8F5';
  ctx.font = 'bold 38px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('AJAY HOTEL', 80, 108);

  ctx.fillStyle = '#D9D2C8';
  ctx.font = '500 18px "DM Sans", sans-serif';
  ctx.fillText('Kyathsandra, Tumakuru  ·  Veg & Non-Veg Dinner Reservation Pass', 80, 144);

  // Booking ID on right of header
  ctx.fillStyle = '#D95D24';
  ctx.font = '600 14px "DM Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('BOOKING REFERENCE', 880, 96);

  ctx.fillStyle = '#FAF8F5';
  ctx.font = 'bold 36px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(reservation.id, 880, 140);
  ctx.textAlign = 'left';

  // Details Grid
  const drawField = (label: string, value: string, x: number, y: number) => {
    ctx.fillStyle = '#6C655D';
    ctx.font = '600 13px "DM Sans", sans-serif';
    ctx.fillText(label.toUpperCase(), x, y);
    ctx.fillStyle = '#1A1817';
    ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(value, x, y + 32);
  };

  drawField('Guest Name', reservation.guestName, 80, 250);
  drawField('Mobile Number', `+91 ${reservation.phone}`, 520, 250);

  drawField('Evening Date', formatReadableDate(reservation.date), 80, 330);
  drawField('Check-in Slot', reservation.timeSlot, 360, 330);
  drawField('Party Size', `${reservation.partySize} Guests`, 620, 330);

  const seatingLabel =
    reservation.seatingPreference === 'cozy-booth'
      ? 'Cozy Booth Seating'
      : reservation.seatingPreference === 'quick-traveler'
        ? 'Quick Traveler Table'
        : 'Main Family Hall';

  drawField('Seating Zone', seatingLabel, 80, 410);
  drawField('Occasion', reservation.occasion, 360, 410);
  drawField('Status', reservation.status, 620, 410);

  // Subtle divider
  ctx.strokeStyle = '#E6E0D8';
  ctx.beginPath();
  ctx.moveTo(80, 474);
  ctx.lineTo(880, 474);
  ctx.stroke();

  // Footer instructions
  ctx.fillStyle = '#6C655D';
  ctx.font = '500 15px "DM Sans", sans-serif';
  ctx.fillText(
    'Dinner Hours: 7:00 PM – 10:00 PM (Last order 9:45 PM)  ·  Please arrive 10 mins before slot.',
    80,
    512
  );
  ctx.fillStyle = '#1A1817';
  ctx.font = '600 14px "DM Sans", sans-serif';
  ctx.fillText(`${RESTAURANT_INFO.fullAddress}  ·  ${RESTAURANT_INFO.phoneDisplay}`, 80, 538);

  const link = document.createElement('a');
  link.download = `${reservation.id}-Ajay-Hotel-Pass.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
