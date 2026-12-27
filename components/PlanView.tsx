"use client";

import { useEffect, useState } from "react";
import FloorPlan from "./FloorPlan";
import type Apartment3D from "./plan3d/Apartment3D";

type Props = {
  floor: number;
  bedrooms: number;
  visible: boolean;
  onOpenRoom: (image: string) => void;
};

// Shows the flat floor plan first and swaps it for the 3D model once that has
// loaded. If the browser can't show 3D, the flat plan simply stays.
export default function PlanView({ floor, bedrooms, visible, onOpenRoom }: Props) {
  const [Model, setModel] = useState<typeof Apartment3D | null>(null);

  useEffect(() => {
    if (!canShow3D()) return;
    let left = false;
    import("./plan3d/Apartment3D")
      .then((file) => {
        if (!left) setModel(() => file.default);
      })
      .catch(() => {}); // Keep the flat plan.

    return () => {
      left = true;
      setModel(null); // Free the graphics card when the visitor leaves the page.
    };
  }, []);

  return (
    <>
      {Model ? (
        <div
          role="group"
          aria-label={`3D floor plan of floor ${floor}`}
          className="absolute inset-x-0 top-0 bottom-28 overflow-hidden"
        >
          <Model bedrooms={bedrooms} visible={visible} onOpenRoom={onOpenRoom} />
        </div>
      ) : (
        <FloorPlan floor={floor} bedrooms={bedrooms} visible={visible} onOpenRoom={onOpenRoom} />
      )}
      <p className="absolute inset-x-0 bottom-20 text-center">
        {Model ? "Drag to turn, scroll to zoom, click a room to look inside" : "Click a room to look inside"}
      </p>
    </>
  );
}

function canShow3D() {
  return document.createElement("canvas").getContext("webgl2") !== null;
}
