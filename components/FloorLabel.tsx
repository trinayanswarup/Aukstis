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
      className="pointer-events-none absolute flex -translate-y-1/2 items-center"
      style={{ right: `${100 - left}%`, top: `${middleY}%` }}
    >
      <div className="flex items-center gap-5 rounded-md bg-ink/95 px-5 py-4">
        <p className="min-w-16 text-center -mt-3 text-7xl leading-none font-medium tabular-nums">
          <span className="sr-only">Floor </span>
          {unit.floor}
        </p>
        <div className="whitespace-nowrap">
          <p className="text-xl font-semibold">{formatPrice(unit.price_eur)}</p>
          <p className="text-soft">{formatBedrooms(unit.bedrooms)}</p>
          <Status status={unit.status} />
          {!matches && <p className="mt-1 text-sm text-soft">Outside your filters</p>}
        </div>
      </div>
      <div className="h-0.5 w-10 bg-amber" />
    </div>
  );
}
