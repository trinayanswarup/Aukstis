import { formatPrice } from "@/lib/format";
import type { Unit } from "@/lib/types";
import BookingForm from "./BookingForm";
import { IconButton } from "./Buttons";
import FloorArrows from "./FloorArrows";
import PhotoCredit from "./PhotoCredit";
import Status from "./Status";

type Props = {
  unit: Unit;
  open: boolean;
  onHide: () => void;
  hasFloorBelow: boolean;
  hasFloorAbove: boolean;
};

// Everything about one apartment, and the way to book it. Visitors can hide it.
export default function UnitPanel({ unit, open, onHide, hasFloorBelow, hasFloorAbove }: Props) {
  const facts = [
    ["Bedrooms", unit.bedrooms],
    ["Bathrooms", unit.bathrooms],
    ["Living area", `${unit.area_m2} m²`],
    ["Terrace", `${unit.terrace_m2} m²`],
  ];

  return (
    <aside
      aria-label={`About floor ${unit.floor}`}
      inert={!open}
      className={`absolute inset-y-5 right-5 flex w-95 flex-col overflow-y-auto rounded-xl [scrollbar-color:var(--color-line)_transparent] [scrollbar-width:thin] border border-cloud/10 bg-panel/93 p-7 transition-[translate,opacity] duration-500 ease-out motion-reduce:transition-none ${open ? "" : "translate-x-[calc(100%+1.25rem)] opacity-0"}`}
    >
      <div className="-mt-3 -mr-3 flex items-center justify-end">
        <FloorArrows floor={unit.floor} hasFloorBelow={hasFloorBelow} hasFloorAbove={hasFloorAbove} />
        <span className="mx-1 h-5 w-px bg-line" />
        <IconButton icon="right" label="Hide details" onClick={onHide} />
      </div>

      <h1 className="font-display text-2xl text-amber">
        Floor
        <span className="block text-9xl leading-[0.95] text-cloud">{unit.floor}</span>
      </h1>

      <div className="mt-6 flex items-baseline justify-between">
        <p className="font-display text-3xl">{formatPrice(unit.price_eur)}</p>
        <Status status={unit.status} />
      </div>

      <p className="mt-4 text-lg leading-relaxed text-pretty text-soft">{unit.description}</p>

      <dl className="mt-6">
        {facts.map(([name, value]) => (
          <div key={name} className="flex justify-between border-t border-line/70 py-2.5">
            <dt className="text-soft">{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 mb-8">
        <BookingForm unit={unit} />
      </div>
      <PhotoCredit />
    </aside>
  );
}
