import { useState } from 'react';
import { ArrowRight, Minus, Plus, Utensils } from 'lucide-react';
import { MENU_ITEMS } from '../data/restaurantData';
import { MenuItem, PreOrderedItem } from '../types/reservation';
import { DietaryMark } from './DietaryMark';

type DietaryFilter = 'all' | 'veg' | 'nonveg';

interface MenuShowcaseProps {
  preOrderedItems: PreOrderedItem[];
  onAddDish: (dish: MenuItem) => void;
  onUpdateDishQty: (dishId: string, delta: number) => void;
  onGoToBooking: () => void;
}

export function MenuShowcase({
  preOrderedItems,
  onAddDish,
  onUpdateDishQty,
  onGoToBooking,
}: MenuShowcaseProps) {
  const [filter, setFilter] = useState<DietaryFilter>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const getQty = (dishId: string) =>
    preOrderedItems.find((item) => item.dishId === dishId)?.quantity ?? 0;

  const filteredItems = MENU_ITEMS.filter((item) => {
    if (filter === 'veg') return item.isVeg;
    if (filter === 'nonveg') return !item.isVeg;
    return true;
  });

  const featuredItems = filteredItems.filter((item) => item.featured && item.image);
  const classicItems = filteredItems.filter((item) => !item.featured || !item.image);

  const totalSelected = preOrderedItems.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = preOrderedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <section id="menu" className="no-print py-16 md:py-24 bg-white border-b border-[#E6E0D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header + Filter Switch */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E6E0D8]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D95D24]">
              Evening Kitchen · Served 7:00 PM – 9:45 PM
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1A1817] text-balance">
              Veg &amp; Non-Veg Dinner Menu
            </h2>
            <p className="mt-2.5 text-[#6C655D] text-base leading-relaxed">
              Pre-select dishes to attach directly to your table booking for faster evening service. Pay comfortably at the table.
            </p>
          </div>

          {/* Prominent All / Veg Only / Non-Veg Only toggle */}
          <div
            className="inline-flex items-center p-1 bg-[#FAF8F5] border border-[#E6E0D8] rounded-lg self-start md:self-auto shrink-0"
            role="tablist"
            aria-label="Filter menu by dietary preference"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              onClick={() => setFilter('all')}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                filter === 'all'
                  ? 'bg-[#1E1C1A] text-[#FAF8F5] shadow-sm'
                  : 'text-[#6C655D] hover:text-[#1A1817]'
              }`}
            >
              All ({MENU_ITEMS.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'veg'}
              onClick={() => setFilter('veg')}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                filter === 'veg'
                  ? 'bg-[#2E7D32] text-white shadow-sm'
                  : 'text-[#2E7D32] hover:bg-[#2E7D32]/10'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  filter === 'veg' ? 'bg-white' : 'bg-[#2E7D32]'
                }`}
                aria-hidden="true"
              />
              Veg Only
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'nonveg'}
              onClick={() => setFilter('nonveg')}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                filter === 'nonveg'
                  ? 'bg-[#C62828] text-white shadow-sm'
                  : 'text-[#C62828] hover:bg-[#C62828]/10'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  filter === 'nonveg' ? 'bg-white' : 'bg-[#C62828]'
                }`}
                aria-hidden="true"
              />
              Non-Veg Only
            </button>
          </div>
        </div>

        {/* Selected dishes notice bar */}
        {totalSelected > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 rounded-lg bg-[#FAF8F5] border border-[#D95D24]/30">
            <p className="text-sm font-medium text-[#1A1817]">
              <strong className="tabular-nums">{totalSelected}</strong>{' '}
              {totalSelected === 1 ? 'dish' : 'dishes'} pre-selected for your dinner table · Estimated{' '}
              <strong className="tabular-nums">₹{totalAmount}</strong>
            </p>
            <button
              type="button"
              onClick={onGoToBooking}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D95D24] hover:underline cursor-pointer whitespace-nowrap"
            >
              Continue to Table Booking
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Featured Photo Cards */}
        {featuredItems.length > 0 && (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredItems.map((dish) => {
              const qty = getQty(dish.id);
              const imgFailed = failedImages[dish.id];
              return (
                <article
                  key={dish.id}
                  className="flex flex-col bg-[#FAF8F5] border border-[#E6E0D8] rounded-lg overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="aspect-[4/3] bg-[#EAE4DC] overflow-hidden relative">
                    {dish.image && !imgFailed ? (
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [dish.id]: true }))
                        }
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#2B2420] to-[#1E1C1A] text-[#FAF8F5] p-4 text-center">
                        <Utensils className="w-7 h-7 text-[#D95D24] mb-2" />
                        <span className="font-display text-sm font-semibold">{dish.name}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6C655D]">
                      <DietaryMark isVeg={dish.isVeg} showLabel size="sm" />
                      <span>{dish.spiceLevel}</span>
                    </div>

                    <h3 className="mt-2 font-display text-base font-bold text-[#1A1817]">
                      {dish.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#6C655D] leading-relaxed flex-1">
                      {dish.description}
                    </p>

                    <div className="mt-4 pt-3 border-t border-[#E6E0D8] flex items-center justify-between gap-2">
                      <div>
                        <span className="font-display text-base font-bold text-[#1A1817] tabular-nums">
                          ₹{dish.price}
                        </span>
                        {dish.priceNote && (
                          <span className="block text-[11px] text-[#6C655D]">
                            {dish.priceNote}
                          </span>
                        )}
                      </div>

                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => onAddDish(dish)}
                          className="px-3 py-1.5 rounded-md border border-[#1E1C1A] text-xs font-semibold text-[#1E1C1A] hover:bg-[#1E1C1A] hover:text-[#FAF8F5] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          + Pre-select
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 bg-[#1E1C1A] text-[#FAF8F5] rounded-md px-1.5 py-1">
                          <button
                            type="button"
                            onClick={() => onUpdateDishQty(dish.id, -1)}
                            aria-label={`Remove one ${dish.name}`}
                            className="w-6 h-6 inline-flex items-center justify-center rounded hover:bg-white/15 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-4 text-center text-xs font-semibold tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateDishQty(dish.id, 1)}
                            aria-label={`Add one ${dish.name}`}
                            className="w-6 h-6 inline-flex items-center justify-center rounded hover:bg-white/15 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Editorial Menu List for Remaining Dishes */}
        <div className="mt-12">
          <h3 className="font-display text-xl font-bold text-[#1A1817] pb-3 border-b border-[#E6E0D8]">
            {filter === 'veg'
              ? 'More Pure Veg Favorites'
              : filter === 'nonveg'
                ? 'More Non-Veg Specialties'
                : 'Tandoor Classics, Curries & Breads'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
            {classicItems.map((dish) => {
              const qty = getQty(dish.id);
              return (
                <div
                  key={dish.id}
                  className="py-5 border-b border-[#E6E0D8] flex items-start justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <DietaryMark isVeg={dish.isVeg} size="sm" />
                      <h4 className="font-display text-base font-bold text-[#1A1817]">
                        {dish.name}
                      </h4>
                    </div>
                    <p className="mt-1 text-xs text-[#6C655D]">
                      <span>{dish.category}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{dish.spiceLevel}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{dish.prepTime}</span>
                    </p>
                    <p className="mt-1.5 text-sm text-[#6C655D] leading-relaxed">
                      {dish.description}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2.5 shrink-0">
                    <span className="font-display text-base font-bold text-[#1A1817] tabular-nums">
                      ₹{dish.price}
                    </span>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onAddDish(dish)}
                        className="px-3 py-1.5 rounded-md border border-[#E6E0D8] bg-[#FAF8F5] text-xs font-semibold text-[#1A1817] hover:border-[#D95D24] hover:text-[#D95D24] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        + Pre-select
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 bg-[#1E1C1A] text-[#FAF8F5] rounded-md px-1.5 py-1">
                        <button
                          type="button"
                          onClick={() => onUpdateDishQty(dish.id, -1)}
                          aria-label={`Remove one ${dish.name}`}
                          className="w-6 h-6 inline-flex items-center justify-center rounded hover:bg-white/15 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-4 text-center text-xs font-semibold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateDishQty(dish.id, 1)}
                          aria-label={`Add one ${dish.name}`}
                          className="w-6 h-6 inline-flex items-center justify-center rounded hover:bg-white/15 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
