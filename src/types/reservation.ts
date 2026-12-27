export type TimeSlot =
  | '7:00 PM'
  | '7:30 PM'
  | '8:00 PM'
  | '8:30 PM'
  | '9:00 PM'
  | '9:30 PM';

export type DiningType = 'family' | 'group';

export type SeatingPreference = 'main-hall' | 'cozy-booth' | 'quick-traveler';

export type DietaryTag = 'veg-only' | 'mixed' | 'jain-mild';

export type Occasion =
  | 'Family Dinner'
  | 'Friends Meetup'
  | 'Birthday'
  | 'Highway Stopover';

export type ReservationStatus =
  | 'Confirmed'
  | 'Seated'
  | 'Completed'
  | 'Cancelled';

export interface MenuItem {
  id: string;
  name: string;
  category: 'Biryani & Rice' | 'Tandoor & Starters' | 'Curries & Gravies' | 'Indian Breads';
  price: number;
  priceNote?: string;
  isVeg: boolean;
  spiceLevel: 'Mild' | 'Medium' | 'Spicy';
  description: string;
  image?: string;
  featured?: boolean;
  prepTime: string;
}

export interface PreOrderedItem {
  dishId: string;
  name: string;
  quantity: number;
  price: number;
  isVeg: boolean;
}

export interface Reservation {
  id: string;
  createdAt: string;
  date: string; // YYYY-MM-DD
  timeSlot: TimeSlot;
  diningType: DiningType;
  partySize: number;
  seatingPreference: SeatingPreference;
  dietaryTags: DietaryTag[];
  guestName: string;
  phone: string; // 10-digit Indian mobile number
  occasion: Occasion;
  specialInstructions: string;
  preOrderedItems: PreOrderedItem[];
  status: ReservationStatus;
  tableNumber?: string;
}

export interface QuickReservePreset {
  date: string;
  timeSlot: TimeSlot;
  partySize: number;
  seatingPreference?: SeatingPreference;
  timestamp: number;
}
