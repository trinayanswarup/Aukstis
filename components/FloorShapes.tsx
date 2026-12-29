import type { MouseEvent } from "react";
import { floorShapes, IMAGE_HEIGHT, IMAGE_WIDTH } from "@/lib/floorShapes";
import { formatBedrooms, formatPrice, statusText } from "@/lib/format";
import type { Unit } from "@/lib/types";

type Props = {
  units: Unit[];
  matchingFloors: Set<number>;
  activeFloor: number | null;
  onActiveFloorChange: (floor: number | null) => void;
  onOpen: (floor: number, event: MouseEvent) => void;
};

// One clickable SVG shape per floor, on top of the tower image.
export default function FloorShapes({
  units,
  matchingFloors,
  activeFloor,
  onActiveFloorChange,
  onOpen,
}: Props) {
  // The top floor comes first, so the Tab key moves down the building.
  const fromTheTop = units.toSorted((a, b) => b.floor - a.floor);

  function shapeStyle(floor: number) {
    if (floor === activeFloor) return "fill-amber/30 stroke-amber";
    if (!matchingFloors.has(floor)) return "fill-ink/75 stroke-transparent";
    return "fill-transparent stroke-transparent";
  }

  return (
    <svg
      viewBox={`0 0 ${IMAGE_WIDTH} ${IMAGE_HEIGHT}`}
      className="absolute inset-0 size-full"
      onMouseLeave={() => onActiveFloorChange(null)}
    >
      {fromTheTop.map((unit) => (
        <a
          key={unit.floor}
          href={`/floors/${unit.floor}`}
          aria-label={`Floor ${unit.floor}, ${formatPrice(unit.price_eur)}, ${formatBedrooms(unit.bedrooms)}, ${statusText[unit.status]}`}
          className="outline-none"
          onMouseEnter={() => onActiveFloorChange(unit.floor)}
          onFocus={() => onActiveFloorChange(unit.floor)}
          onBlur={() => onActiveFloorChange(null)}
          onClick={(event) => onOpen(unit.floor, event)}
        >
          <polygon
            points={floorShapes[unit.floor]}
            strokeWidth={2}
            strokeLinejoin="round"
            className={`transition-colors duration-500 ease-out ${shapeStyle(unit.floor)}`}
          />
        </a>
      ))}
    </svg>
  );
}
