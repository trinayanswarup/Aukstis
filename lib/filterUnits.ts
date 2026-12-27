import type { Filters, Unit } from "./types";

// Returns the units that match every filter the visitor has set.
export function filterUnits(units: Unit[], filters: Filters): Unit[] {
  return units.filter((unit) => {
    if (filters.maxPrice !== null && unit.price_eur > filters.maxPrice) return false;
    if (filters.bedrooms !== null && unit.bedrooms !== filters.bedrooms) return false;
    if (filters.onlyAvailable && unit.status !== "available") return false;
    return true;
  });
}
