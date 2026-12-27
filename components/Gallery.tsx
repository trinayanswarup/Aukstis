"use client";

import Image from "next/image";
import { useState } from "react";
import { roomImages } from "@/lib/images";
import FloorPlan from "./FloorPlan";

const PLAN = "Floor plan";

// The floor plan and the room images. Visitors switch between them with the
// buttons at the bottom, or by clicking a room on the plan.
export default function Gallery({ floor, bedrooms }: { floor: number; bedrooms: number }) {
  const [selected, setSelected] = useState(PLAN);

  function fade(name: string) {
    const opacity = name === selected ? "opacity-100" : "pointer-events-none opacity-0";
    return `transition-opacity duration-500 motion-reduce:transition-none ${opacity}`;
  }

  return (
    <section aria-label="Images" className="relative overflow-hidden">
      <div aria-hidden={selected !== PLAN} className={fade(PLAN)}>
        <FloorPlan
          floor={floor}
          bedrooms={bedrooms}
          visible={selected === PLAN}
          onOpenRoom={setSelected}
        />
        <p className="absolute inset-x-0 bottom-20 text-center">Click a room to look inside</p>
      </div>

      {roomImages.map((image) => (
        <Image
          key={image.src}
          src={image.src}
          alt={`${image.name} on floor ${floor}`}
          fill
          sizes="70vw"
          aria-hidden={image.name !== selected}
          className={`object-cover ${fade(image.name)}`}
        />
      ))}

      <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 rounded-md bg-ink p-1 whitespace-nowrap">
        {[PLAN, ...roomImages.map((image) => image.name)].map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === selected}
            onClick={() => setSelected(name)}
            className="cursor-pointer rounded px-4 py-2 hover:bg-panel aria-pressed:bg-cloud aria-pressed:text-ink"
          >
            {name}
          </button>
        ))}
      </div>
    </section>
  );
}
