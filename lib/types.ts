// One apartment. The names match the columns of the "units" table.
export type Unit = {
  floor: number;
  bedrooms: number;
  bathrooms: number;
  area_m2: number;
  terrace_m2: number;
  price_eur: number;
  description: string;
  // "unknown" is only used when the database can't be reached.
  status: "available" | "reserved" | "unknown";
};

// null means the visitor hasn't chosen anything for that filter.
export type Filters = {
  maxPrice: number | null;
  bedrooms: number | null;
  onlyAvailable: boolean;
};
