interface DietaryMarkProps {
  isVeg: boolean;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export function DietaryMark({ isVeg, showLabel = false, size = 'md' }: DietaryMarkProps) {
  const outer = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const inner = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2';

  return (
    <span className="inline-flex items-center gap-1.5 shrink-0">
      <span
        className={`${outer} inline-flex items-center justify-center rounded-[2px] border-[1.5px] ${
          isVeg ? 'border-[#2E7D32]' : 'border-[#C62828]'
        }`}
        aria-label={isVeg ? 'Pure Vegetarian' : 'Non-Vegetarian'}
        title={isVeg ? 'Pure Vegetarian' : 'Non-Vegetarian'}
      >
        {isVeg ? (
          <span className={`${inner} rounded-full bg-[#2E7D32]`} />
        ) : (
          <span
            className={`${inner} bg-[#C62828]`}
            style={{ clipPath: 'polygon(50% 10%, 10% 90%, 90% 90%)' }}
          />
        )}
      </span>
      {showLabel && (
        <span
          className={`text-xs font-medium ${
            isVeg ? 'text-[#2E7D32]' : 'text-[#C62828]'
          }`}
        >
          {isVeg ? 'Veg' : 'Non-Veg'}
        </span>
      )}
    </span>
  );
}
