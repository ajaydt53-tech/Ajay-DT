import { DietaryTag, MenuItem, Occasion, SeatingPreference, TimeSlot } from '../types/reservation';

export const RESTAURANT_INFO = {
  name: 'Ajay Hotel',
  area: 'Kyathsandra, Tumakuru',
  fullAddress: 'BH Road (Near NH-48 Corridor), Kyathsandra, Tumakuru, Karnataka 572104',
  phoneDisplay: '+91 816 229 4510',
  phoneHref: 'tel:+918162294510',
  whatsappNumber: '918162294510',
  hoursDisplay: '7:00 PM – 10:00 PM',
  lastOrderTime: '9:45 PM',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kyathsandra+Tumakuru+Karnataka+572104',
  maxCapacityPerSlot: 48,
};

export const MEDIA_ASSETS = {
  heroEveningDining: '/src/assets/images/hero_evening_dining_1798354454530.jpg',
  dishChickenBiryani: '/src/assets/images/dish_chicken_biryani_1798354455334.jpg',
  dishTandooriPlatter: '/src/assets/images/dish_tandoori_platter_1798354455698.jpg',
  dishPaneerButterMasala: '/src/assets/images/dish_paneer_butter_masala_1798354455864.jpg',
  dishGobiManchurian: '/src/assets/images/dish_gobi_manchurian_1798354455334.jpg',
  diningFamilyHall: '/src/assets/images/dining_family_hall_1798354456573.jpg',
};

export const TIME_SLOTS: { value: TimeSlot; label: string; note: string }[] = [
  { value: '7:00 PM', label: '7:00 PM', note: 'First seating · Fresh tandoor' },
  { value: '7:30 PM', label: '7:30 PM', note: 'Popular for families' },
  { value: '8:00 PM', label: '8:00 PM', note: 'Peak dinner service' },
  { value: '8:30 PM', label: '8:30 PM', note: 'Prime evening slot' },
  { value: '9:00 PM', label: '9:00 PM', note: 'Relaxed late dining' },
  { value: '9:30 PM', label: '9:30 PM', note: 'Last order 9:45 PM' },
];

export const SEATING_OPTIONS: {
  id: SeatingPreference;
  title: string;
  capacityNote: string;
  description: string;
  bestFor: string;
}[] = [
  {
    id: 'main-hall',
    title: 'Main Family Dining Hall',
    capacityNote: 'Tables for 2 to 20 guests',
    description: 'Spacious walnut tables with warm overhead lighting, ideal for unhurried family dinners and group gatherings.',
    bestFor: 'Families & celebrations',
  },
  {
    id: 'cozy-booth',
    title: 'Cozy Booth Seating',
    capacityNote: '2 to 6 guests per booth',
    description: 'Cushioned high-back leather booths along the quiet wall offering comfort and easy conversation.',
    bestFor: 'Small families & elders',
  },
  {
    id: 'quick-traveler',
    title: 'Quick Traveler Table',
    capacityNote: '1 to 8 guests · Near entrance',
    description: 'Fast-service tables near the parcel counter with clear parking visibility for NH-48 / BH Road stops.',
    bestFor: 'Highway stopovers',
  },
];

export const DIETARY_TAG_OPTIONS: {
  id: DietaryTag;
  label: string;
  description: string;
}[] = [
  {
    id: 'veg-only',
    label: 'Veg Only Table',
    description: 'Pure vegetarian dishes & separate serving ware',
  },
  {
    id: 'mixed',
    label: 'Mixed (Veg & Non-Veg)',
    description: 'Full family menu for the table',
  },
  {
    id: 'jain-mild',
    label: 'Jain / Mild Spice Request',
    description: 'Lighter spice, no excess chilli on request',
  },
];

export const OCCASIONS: Occasion[] = [
  'Family Dinner',
  'Friends Meetup',
  'Birthday',
  'Highway Stopover',
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'chicken-dum-biryani',
    name: 'Chicken Dum Biryani',
    category: 'Biryani & Rice',
    price: 250,
    isVeg: false,
    spiceLevel: 'Medium',
    description: 'Long-grain basmati rice layered with spiced chicken, saffron, crispy onions, and fresh mint. Served with chilled raita.',
    image: MEDIA_ASSETS.dishChickenBiryani,
    featured: true,
    prepTime: 'Ready hot',
  },
  {
    id: 'tandoori-chicken',
    name: 'Tandoori Chicken',
    category: 'Tandoor & Starters',
    price: 280,
    priceNote: 'Half · ₹490 Full',
    isVeg: false,
    spiceLevel: 'Medium',
    description: 'Overnight yogurt-and-spice marinated chicken charred over glowing clay tandoor coals with lime and mint chutney.',
    image: MEDIA_ASSETS.dishTandooriPlatter,
    featured: true,
    prepTime: '18 mins',
  },
  {
    id: 'paneer-butter-masala',
    name: 'Paneer Butter Masala',
    category: 'Curries & Gravies',
    price: 230,
    isVeg: true,
    spiceLevel: 'Mild',
    description: 'Soft cottage cheese cubes simmered in a velvety tomato-cashew butter gravy scented with kasuri methi and cream.',
    image: MEDIA_ASSETS.dishPaneerButterMasala,
    featured: true,
    prepTime: '15 mins',
  },
  {
    id: 'gobi-manchurian',
    name: 'Gobi Manchurian',
    category: 'Tandoor & Starters',
    price: 160,
    isVeg: true,
    spiceLevel: 'Medium',
    description: 'Crisp golden cauliflower florets tossed in a savory garlic, ginger, soy, and spring onion glaze.',
    image: MEDIA_ASSETS.dishGobiManchurian,
    featured: true,
    prepTime: '12 mins',
  },
  {
    id: 'palak-paneer',
    name: 'Palak Paneer',
    category: 'Curries & Gravies',
    price: 210,
    isVeg: true,
    spiceLevel: 'Mild',
    description: 'Freshly blanched spinach purée tempered with cumin, garlic, and gentle spices folded with tender paneer.',
    prepTime: '15 mins',
  },
  {
    id: 'dal-tadka',
    name: 'Dal Tadka',
    category: 'Curries & Gravies',
    price: 150,
    isVeg: true,
    spiceLevel: 'Mild',
    description: 'Slow-cooked yellow toor and moong lentils finished with a sizzling ghee, cumin, and red chilli tempering.',
    prepTime: '10 mins',
  },
  {
    id: 'veg-fried-rice',
    name: 'Veg Fried Rice',
    category: 'Biryani & Rice',
    price: 170,
    isVeg: true,
    spiceLevel: 'Mild',
    description: 'Wok-tossed basmati rice with crisp carrots, beans, spring onions, and subtle cracked pepper.',
    prepTime: '12 mins',
  },
  {
    id: 'butter-roti',
    name: 'Butter Roti',
    category: 'Indian Breads',
    price: 35,
    isVeg: true,
    spiceLevel: 'Mild',
    description: 'Whole-wheat flatbread baked crisp on the tandoor wall and brushed lightly with melted butter.',
    prepTime: '8 mins',
  },
  {
    id: 'garlic-naan',
    name: 'Garlic Naan',
    category: 'Indian Breads',
    price: 55,
    isVeg: true,
    spiceLevel: 'Mild',
    description: 'Pillowy blistered tandoori naan topped with toasted minced garlic, butter, and chopped coriander.',
    prepTime: '8 mins',
  },
  {
    id: 'chicken-tikka',
    name: 'Chicken Tikka',
    category: 'Tandoor & Starters',
    price: 260,
    isVeg: false,
    spiceLevel: 'Medium',
    description: 'Boneless chicken morsels marinated in Kashmiri chilli, curd, and ginger-garlic, roasted smoky on skewers.',
    prepTime: '16 mins',
  },
  {
    id: 'chicken-pepper-dry',
    name: 'Chicken Pepper Dry',
    category: 'Tandoor & Starters',
    price: 240,
    isVeg: false,
    spiceLevel: 'Spicy',
    description: 'Karnataka-style dry-tossed chicken with freshly crushed black pepper, curry leaves, shallots, and green chillies.',
    prepTime: '15 mins',
  },
  {
    id: 'egg-masala',
    name: 'Egg Masala',
    category: 'Curries & Gravies',
    price: 170,
    isVeg: false,
    spiceLevel: 'Medium',
    description: 'Boiled farm eggs simmered in a rich roasted onion, tomato, and aromatic coastal spice masala.',
    prepTime: '12 mins',
  },
  {
    id: 'mutton-curry',
    name: 'Mutton Curry',
    category: 'Curries & Gravies',
    price: 320,
    isVeg: false,
    spiceLevel: 'Spicy',
    description: 'Tender bone-in mutton slow-braised in a hearty blend of roasted whole spices, coconut, and pepper.',
    prepTime: 'Ready hot',
  },
];
