"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { filterUnits } from "@/lib/filterUnits";
import { floorPosition } from "@/lib/floorShapes";
import type { Unit } from "@/lib/types";
import FilterBar, { NO_FILTERS } from "./FilterBar";
import FloorLabel from "./FloorLabel";
import FloorShapes from "./FloorShapes";
import Scene from "./Scene";

const ZOOM_TIME = 600; // milliseconds

export default function BuildingView({ units }: { units: Unit[] }) {
  const router = useRouter();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [activeFloor, setActiveFloor] = useState<number | null>(null);
  const [openingFloor, setOpeningFloor] = useState<number | null>(null);

  // See lib/getUnits.ts: "unknown" means we are showing the saved copy.
  const databaseIsDown = units.some((unit) => unit.status === "unknown");
  const activeFilters = databaseIsDown ? { ...filters, onlyAvailable: false } : filters;

  const matchingUnits = filterUnits(units, activeFilters);
  const matchingFloors = new Set(matchingUnits.map((unit) => unit.floor));
  const activeUnit = units.find((unit) => unit.floor === activeFloor);

  // Next.js keeps this page in memory after you leave it. Undo the zoom when
  // that happens, so the building looks normal when you come back.
  useEffect(() => {
    return () => {
      setOpeningFloor(null);
      setActiveFloor(null);
    };
  }, []);

  // Zooms into the floor, then opens its page.
  function openFloor(floor: number, event: MouseEvent) {
    // Let the browser handle "open in a new tab".
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    if (openingFloor !== null) return;

    const url = `/floors/${floor}`;
    const prefersLessMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersLessMotion) {
      router.push(url);
      return;
    }
    router.prefetch(url);
    setOpeningFloor(floor);
    setTimeout(() => router.push(url), ZOOM_TIME);
  }

  // The zoom grows from the middle of the chosen floor.
  const zoomTarget = floorPosition(openingFloor ?? activeFloor ?? 6);

  return (
    <main className="relative">
      <Scene
        className={openingFloor ? "scale-500 transition-[scale] ease-in" : ""}
        style={{
          transformOrigin: `${zoomTarget.middleX}% ${zoomTarget.middleY}%`,
          transitionDuration: `${ZOOM_TIME}ms`,
        }}
      >
        <FloorShapes
          units={units}
          matchingFloors={matchingFloors}
          activeFloor={activeFloor}
          onActiveFloorChange={setActiveFloor}
          onOpen={openFloor}
        />
        {activeUnit && openingFloor === null && (
          <FloorLabel unit={activeUnit} matches={matchingFloors.has(activeUnit.floor)} />
        )}
      </Scene>

      {/* Darkens the sky in the corner, so the title stays easy to read. */}
      <div className="pointer-events-none absolute top-0 left-0 h-144 w-240 bg-radial-[at_top_left] from-ink/80 to-transparent to-70%" />
      <header className="pointer-events-none absolute top-8 left-8 max-w-44 min-[1150px]:max-w-xs">
        <h1 className="font-display text-7xl">Aukštis</h1>
        <p className="mt-4 text-xl leading-snug">Twelve apartments above Vilnius, one on each floor.</p>
        <p className="mt-2 text-soft">Point at a floor to see it. Click to go inside.</p>
      </header>
      <div className="pointer-events-none absolute top-8 right-8 w-64 text-right">
        <p>This building is fictional.</p>
        {databaseIsDown && (
          <p role="status" className="glass mt-4 rounded-lg px-4 py-3 text-left">
            Booking is off right now because we can&apos;t reach our database.
            You can still look around.
          </p>
        )}
      </div>

      <FilterBar
        units={units}
        filters={activeFilters}
        availabilityIsKnown={!databaseIsDown}
        matchCount={matchingUnits.length}
        onChange={setFilters}
      />

      {/* Fades to the floor page's background at the end of the zoom. */}
      <div
        className={`pointer-events-none fixed inset-0 bg-ink ${openingFloor ? "opacity-100 transition-opacity" : "opacity-0"}`}
        style={{ transitionDuration: `${ZOOM_TIME}ms`, transitionTimingFunction: "ease-in" }}
      />
    </main>
  );
}
