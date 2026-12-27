import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Unit } from "@/lib/types";
import BookingForm from "./BookingForm";
import PhotoCredit from "./PhotoCredit";
import Status from "./Status";

type Props = { unit: Unit; hasFloorBelow: boolean; hasFloorAbove: boolean };

const linkStyle = "underline underline-offset-4 hover:text-amber";

// Everything about one apartment, and the way to book it.
export default function UnitPanel({ unit, hasFloorBelow, hasFloorAbove }: Props) {
  const facts = [
    ["Bedrooms", unit.bedrooms],
    ["Bathrooms", unit.bathrooms],
    ["Living area", `${unit.area_m2} m²`],
    ["Terrace", `${unit.terrace_m2} m²`],
  ];

  return (
    <aside className="flex flex-col gap-6 overflow-y-auto bg-panel p-8">
      <Link href="/" className={`self-start ${linkStyle}`}>
        Back to the building
      </Link>

      <div className="flex items-end justify-between">
        <h1 className="text-xl">
          Floor
          <span className="block text-8xl leading-[0.9] font-medium tabular-nums">{unit.floor}</span>
        </h1>
        <nav aria-label="Other floors" className="flex flex-col items-end gap-1">
          {hasFloorAbove && (
            <Link href={`/floors/${unit.floor + 1}`} className={linkStyle}>
              Up to floor {unit.floor + 1}
            </Link>
          )}
          {hasFloorBelow && (
            <Link href={`/floors/${unit.floor - 1}`} className={linkStyle}>
              Down to floor {unit.floor - 1}
            </Link>
          )}
        </nav>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-3xl font-semibold">{formatPrice(unit.price_eur)}</p>
        <Status status={unit.status} />
      </div>

      <p>{unit.description}</p>

      <dl className="grid grid-cols-2 gap-x-6">
        {facts.map(([name, value]) => (
          <div key={name} className="flex justify-between border-t border-line py-2">
            <dt className="text-soft">{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <BookingForm unit={unit} />
      <PhotoCredit />
    </aside>
  );
}
