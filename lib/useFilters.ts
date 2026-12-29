import { useState } from "react";
import { filterUnits } from "./filterUnits";
import type { Filters, Unit } from "./types";

export const NO_FILTERS: Filters = {
  maxPrice: null,
  bedrooms: null,
  onlyAvailable: false,
};

// The chosen filters and the units that match them.
export function useFilters(units: Unit[]) {
  const [chosen, setFilters] = useState(NO_FILTERS);

  // See lib/getUnits.ts: "unknown" means we are showing the saved copy.
  const databaseIsDown = units.some((unit) => unit.status === "unknown");
  const filters = databaseIsDown ? { ...chosen, onlyAvailable: false } : chosen;

  return { filters, setFilters, databaseIsDown, matchingUnits: filterUnits(units, filters) };
}
