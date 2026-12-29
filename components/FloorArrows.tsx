import Link from "next/link";
import { iconButtonStyle } from "./Buttons";
import Icon from "./Icon";

export type FloorArrowsProps = { floor: number; hasFloorBelow: boolean; hasFloorAbove: boolean };

// Arrows to the apartments above and below.
export default function FloorArrows({ floor, hasFloorBelow, hasFloorAbove }: FloorArrowsProps) {
  return (
    <nav aria-label="Other floors" className="flex">
      <Arrow icon="down" label={`Down to floor ${floor - 1}`} floor={hasFloorBelow ? floor - 1 : null} />
      <Arrow icon="up" label={`Up to floor ${floor + 1}`} floor={hasFloorAbove ? floor + 1 : null} />
    </nav>
  );
}

function Arrow({ icon, label, floor }: { icon: "up" | "down"; label: string; floor: number | null }) {
  // Keep an empty place on the top and bottom floor, so the other arrow stays put.
  if (floor === null) {
    return (
      <span className="grid size-10 place-items-center opacity-25">
        <Icon name={icon} />
      </span>
    );
  }
  return (
    <Link href={`/floors/${floor}`} aria-label={label} title={label} className={iconButtonStyle}>
      <Icon name={icon} />
    </Link>
  );
}
