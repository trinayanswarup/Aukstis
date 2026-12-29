import { formatPrice } from "@/lib/format";
import type { Filters, Unit } from "@/lib/types";
import { NO_FILTERS } from "@/lib/useFilters";

const PRICE_STEP = 10_000;

type Props = {
  units: Unit[];
  filters: Filters;
  matchCount: number;
  availabilityIsKnown: boolean;
  onChange: (filters: Filters) => void;
  className: string;
};

export default function FilterBar({
  units,
  filters,
  matchCount,
  availabilityIsKnown,
  onChange,
  className,
}: Props) {
  const prices = units.map((unit) => unit.price_eur);
  const lowestPrice = Math.ceil(Math.min(...prices) / PRICE_STEP) * PRICE_STEP;
  const highestPrice = Math.ceil(Math.max(...prices) / PRICE_STEP) * PRICE_STEP;
  const bedroomOptions = [...new Set(units.map((unit) => unit.bedrooms))].sort();
  const price = filters.maxPrice ?? highestPrice;
  const anyFilterSet =
    filters.maxPrice !== null || filters.bedrooms !== null || filters.onlyAvailable;

  return (
    <form
      aria-label="Filter floors"
      className={`flex flex-wrap items-center gap-x-10 whitespace-nowrap ${className}`}
    >
      <label className="flex max-w-full items-center gap-3">
        <span className="w-32 shrink-0">Up to {formatPrice(price)}</span>
        <input
          type="range"
          min={lowestPrice}
          max={highestPrice}
          step={PRICE_STEP}
          value={price}
          onChange={(event) => {
            const chosen = Number(event.target.value);
            onChange({ ...filters, maxPrice: chosen === highestPrice ? null : chosen });
          }}
          className="w-40 min-w-0 accent-amber"
        />
      </label>

      <fieldset className="flex items-center gap-3">
        <legend className="float-left">Bedrooms</legend>
        <div className="flex rounded-lg border border-cloud/10 p-1">
          {[null, ...bedroomOptions].map((option) => (
            <label
              key={option ?? "any"}
              className="cursor-pointer rounded-md px-3 py-1 pointer-coarse:py-2 transition-colors duration-300 hover:bg-cloud/10 has-checked:bg-cloud has-checked:text-ink has-focus-visible:outline-3 has-focus-visible:outline-amber"
            >
              <input
                type="radio"
                name="bedrooms"
                className="sr-only"
                checked={filters.bedrooms === option}
                onChange={() => onChange({ ...filters, bedrooms: option })}
              />
              {option ?? "Any"}
            </label>
          ))}
        </div>
      </fieldset>

      <label className={`flex items-center gap-2 ${availabilityIsKnown ? "" : "text-soft"}`}>
        <input
          type="checkbox"
          checked={filters.onlyAvailable}
          disabled={!availabilityIsKnown}
          onChange={(event) => onChange({ ...filters, onlyAvailable: event.target.checked })}
          className="size-4 accent-amber"
        />
        Available only
      </label>

      <p aria-live="polite" className="ml-auto">
        {matchCount === 0
          ? "No floors match"
          : `${matchCount} of ${units.length} floors match`}
      </p>
      <button
        type="button"
        onClick={() => onChange(NO_FILTERS)}
        className={`cursor-pointer underline underline-offset-4 hover:text-amber ${anyFilterSet ? "" : "invisible hidden wide:block"}`}
      >
        Clear filters
      </button>
    </form>
  );
}
