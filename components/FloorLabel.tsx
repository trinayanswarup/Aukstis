import { floorPosition } from "@/lib/floorShapes";
import { formatBedrooms, formatPrice } from "@/lib/format";
import type { Unit } from "@/lib/types";
import Status from "./Status";

type Props = { unit: Unit; matches: boolean };

// The card that appears to the left of the floor you point at.
export default function FloorLabel({ unit, matches }: Props) {
  const { left, middleY } = floorPosition(unit.floor);

  return (
    <div
      className="pointer-events-none absolute flex -translate-y-1/2 items-center transition-[top,right] duration-300 ease-out motion-reduce:transition-none"
      style={{ right: `${100 - left}%`, top: `${middleY}%` }}
    >
      <div className="flex items-center glass gap-6 rounded-xl px-6 py-5">
        <p className="min-w-16 text-center font-display text-7xl leading-none">
          <span className="sr-only">Floor </span>
          {unit.floor}
        </p>
        <div className="whitespace-nowrap">
          <p className="font-display text-2xl">{formatPrice(unit.price_eur)}</p>
          <p className="text-soft">{formatBedrooms(unit.bedrooms)}</p>
          <Status status={unit.status} />
          {!matches && <p className="mt-1 text-sm text-soft">Outside your filters</p>}
        </div>
      </div>
      <div className="h-px w-10 bg-amber" />
    </div>
  );
}
