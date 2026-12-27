"use client";

import Image from "next/image";
import { useState } from "react";
import { floorPlanImage, roomImages } from "@/lib/images";

// The floor plan and the room images, with buttons to switch between them.
export default function Gallery({ floor, bedrooms }: { floor: number; bedrooms: number }) {
  const images = [{ name: "Floor plan", src: floorPlanImage(bedrooms) }, ...roomImages];
  const [selected, setSelected] = useState(0);

  return (
    <section aria-label="Images" className="relative overflow-hidden">
      {images.map((image, index) => (
        <Image
          key={image.src}
          src={image.src}
          alt={`${image.name} on floor ${floor}`}
          fill
          preload={index === 0}
          sizes="70vw"
          aria-hidden={index !== selected}
          className={`transition-opacity duration-500 motion-reduce:transition-none ${
            index === 0 ? "object-contain p-6 pb-24" : "object-cover"
          } ${index === selected ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 rounded-md bg-ink p-1 whitespace-nowrap">
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
            className="cursor-pointer rounded px-4 py-2 hover:bg-panel aria-pressed:bg-cloud aria-pressed:text-ink"
          >
            {image.name}
          </button>
        ))}
      </div>
    </section>
  );
}
