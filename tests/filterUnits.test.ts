import { describe, expect, test } from "vitest";
import { filterUnits } from "@/lib/filterUnits";
import type { Filters, Unit } from "@/lib/types";

const NO_FILTERS: Filters = { maxPrice: null, bedrooms: null, onlyAvailable: false };

function makeUnit(floor: number, changes: Partial<Unit>): Unit {
  return {
    floor,
    bedrooms: 2,
    bathrooms: 1,
    area_m2: 80,
    terrace_m2: 8,
    price_eur: 400_000,
    description: "",
    status: "available",
    ...changes,
  };
}

const units = [
  makeUnit(1, { bedrooms: 1, price_eur: 300_000 }),
  makeUnit(2, { bedrooms: 2, price_eur: 400_000, status: "reserved" }),
  makeUnit(3, { bedrooms: 2, price_eur: 500_000 }),
  makeUnit(4, { bedrooms: 3, price_eur: 600_000, status: "unknown" }),
];

// Runs the filter and returns only the floor numbers, which are easy to compare.
function floorsFor(filters: Partial<Filters>) {
  return filterUnits(units, { ...NO_FILTERS, ...filters }).map((unit) => unit.floor);
}

describe("filterUnits", () => {
  test("returns every unit when no filter is set", () => {
    expect(floorsFor({})).toEqual([1, 2, 3, 4]);
  });

  test("keeps units up to and including the highest price", () => {
    expect(floorsFor({ maxPrice: 400_000 })).toEqual([1, 2]);
    expect(floorsFor({ maxPrice: 399_999 })).toEqual([1]);
  });

  test("keeps units with exactly the chosen number of bedrooms", () => {
    expect(floorsFor({ bedrooms: 2 })).toEqual([2, 3]);
  });

  test("onlyAvailable leaves out reserved and unknown units", () => {
    expect(floorsFor({ onlyAvailable: true })).toEqual([1, 3]);
  });

  test("a unit must match all filters at once", () => {
    expect(floorsFor({ maxPrice: 500_000, bedrooms: 2, onlyAvailable: true })).toEqual([3]);
  });

  test("returns an empty list when nothing matches", () => {
    expect(floorsFor({ bedrooms: 9 })).toEqual([]);
    expect(filterUnits([], NO_FILTERS)).toEqual([]);
  });

  test("doesn't change the original list", () => {
    const before = structuredClone(units);
    floorsFor({ maxPrice: 1 });
    expect(units).toEqual(before);
  });
});
