import type { RefObject } from "react";
import type { Area, PlanLayout, Room } from "@/lib/planLayouts";

type Props = {
  layout: PlanLayout;
  room: Room;
  // The arrow that shows where the visitor looks. RoomViewer turns it.
  arrow: RefObject<HTMLDivElement | null>;
  onOpenRoom: (name: string) => void;
};

// A small floor plan that shows where the visitor stands. Click a room to go there.
export default function MiniPlan({ layout, room, arrow, onOpenRoom }: Props) {
  const { width, depth, rooms } = layout;
  const [standX, standZ] = room.view!;

  function place({ x, z, width: w, depth: d }: Area) {
    return {
      left: `${(x / width) * 100}%`,
      top: `${(z / depth) * 100}%`,
      width: `${(w / width) * 100}%`,
      height: `${(d / depth) * 100}%`,
    };
  }

  return (
    <nav aria-label="Rooms on the plan" className="glass pointer-events-auto w-50 rounded-lg p-3">
      <p aria-live="polite" className="mb-2 leading-tight">{room.name}</p>
      <div className="relative" style={{ aspectRatio: width / depth }}>
        {rooms.map((other) =>
          other.view ? (
            <button
              key={other.name}
              type="button"
              title={other.name}
              aria-label={`Go to ${other.name}`}
              aria-current={other === room ? "location" : undefined}
              onClick={() => onOpenRoom(other.name)}
              style={place(other)}
              className="absolute cursor-pointer border border-cloud/45 transition-colors duration-300 hover:bg-amber/40 focus-visible:z-10 aria-[current]:bg-amber/25"
            />
          ) : (
            <div key={other.name} style={place(other)} className="absolute border border-cloud/45" />
          ),
        )}
        <div
          ref={arrow}
          className="pointer-events-none absolute transition-[left,top] duration-[1800ms] ease-out motion-reduce:transition-none"
          style={{ left: `${(standX / width) * 100}%`, top: `${(standZ / depth) * 100}%` }}
        >
          <svg viewBox="-20 -20 40 40" aria-hidden className="absolute -top-5 -left-5 size-10 fill-amber">
            <path d="M0 0L-10 -17A20 20 0 0 1 10 -17Z" opacity="0.55" />
            <circle r="4" />
          </svg>
        </div>
      </div>
    </nav>
  );
}
