"use client";

import Link from "next/link";
import { useState } from "react";
import { formatBedrooms, formatPrice } from "@/lib/format";
import type { Unit } from "@/lib/types";
import { NO_FILTERS, useFilters } from "@/lib/useFilters";
import FilterBar from "../FilterBar";
import FloorShapes from "../FloorShapes";
import Icon from "../Icon";
import Scene from "../Scene";
import Status from "../Status";

// The building page on phones: tap a floor on the tower, or choose one from the list.
export default function PhoneBuilding({ units }: { units: Unit[] }) {
  const { filters, setFilters, databaseIsDown, matchingUnits } = useFilters(units);
  const [chosenFloor, setChosenFloor] = useState<number | null>(null);
  const chosenUnit = units.find((unit) => unit.floor === chosenFloor);
  const matchingFloors = new Set(matchingUnits.map((unit) => unit.floor));

  return (
    <main>
      <div className="relative grid">
        <div className="col-start-1 row-start-1">
          <Scene>
            <FloorShapes
              units={units}
              matchingFloors={matchingFloors}
              activeFloor={chosenFloor}
              // Keep the chosen floor when the finger leaves it.
              onActiveFloorChange={(floor) => floor !== null && setChosenFloor(floor)}
              onOpen={(floor, event) => {
                event.preventDefault();
                setChosenFloor(floor);
              }}
            />
          </Scene>
        </div>

        <header className="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-ink/70 to-transparent px-5 pt-4 pb-10">
          <h1 className="font-display text-4xl">Aukštis</h1>
          <p>Twelve apartments above Vilnius</p>
        </header>

        {/* On top of the tower. "sticky" keeps it in view on a phone on its side. */}
        <div
          aria-live="polite"
          className="glass sticky bottom-4 col-start-1 row-start-1 m-4 max-w-md self-end rounded-xl p-4"
        >
          {chosenUnit ? (
            <div className="flex items-center gap-4">
              <p className="min-w-12 text-center font-display text-5xl leading-none">
                <span className="sr-only">Floor </span>
                {chosenUnit.floor}
              </p>
              <div className="grow leading-snug whitespace-nowrap">
                <p className="font-display text-xl">{formatPrice(chosenUnit.price_eur)}</p>
                <p className="text-soft">{formatBedrooms(chosenUnit.bedrooms)}</p>
                <Status status={chosenUnit.status} />
              </div>
              <Link
                href={`/floors/${chosenUnit.floor}`}
                className="rounded-lg bg-amber px-4 py-3 text-center font-medium text-ink"
              >
                Look inside
              </Link>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-4">
              <p className="text-lg">Tap a floor of the tower</p>
              <a href="#floors" className="py-2 whitespace-nowrap text-amber underline underline-offset-4">
                See the list
              </a>
            </div>
          )}
        </div>
      </div>

      <section id="floors" className="mx-auto max-w-xl px-5 pt-10 pb-8">
        <h2 className="font-display text-3xl">All floors</h2>
        {databaseIsDown && (
          <p role="status" className="mt-4 rounded-lg bg-panel p-4">
            Booking is off right now because we can&apos;t reach our database.
            You can still look around.
          </p>
        )}
        <FilterBar
          units={units}
          filters={filters}
          availabilityIsKnown={!databaseIsDown}
          matchCount={matchingUnits.length}
          onChange={setFilters}
          className="mt-5 gap-y-4 pb-5"
        />

        <ul className="border-b border-line/70">
          {matchingUnits
            .toSorted((a, b) => b.floor - a.floor)
            .map((unit) => (
              <li key={unit.floor} className="border-t border-line/70">
                <Link href={`/floors/${unit.floor}`} className="flex items-center gap-4 py-3">
                  <span className="w-12 font-display text-4xl leading-none">
                    <span className="sr-only">Floor </span>
                    {unit.floor}
                  </span>
                  <span className="grow leading-snug">
                    <span className="block text-lg">{formatPrice(unit.price_eur)}</span>
                    <span className="text-soft">
                      {formatBedrooms(unit.bedrooms)}, {unit.area_m2} m²
                    </span>
                  </span>
                  <Status status={unit.status} />
                  <Icon name="right" />
                </Link>
              </li>
            ))}
        </ul>
        {matchingUnits.length === 0 && (
          <button
            type="button"
            onClick={() => setFilters(NO_FILTERS)}
            className="mt-5 w-full rounded-lg border border-line py-3"
          >
            Show all floors again
          </button>
        )}

        <p className="mt-8 text-soft">
          This building is fictional. The site is best viewed on a computer: there you
          can walk through the rooms.
        </p>
      </section>
    </main>
  );
}
