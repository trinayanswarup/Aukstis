import type { Unit } from "./types";

const euros = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

export function formatPrice(price: number) {
  return euros.format(price);
}

export function formatBedrooms(count: number) {
  return count === 1 ? "1 bedroom" : `${count} bedrooms`;
}

export const statusText: Record<Unit["status"], string> = {
  available: "Available",
  reserved: "Reserved",
  unknown: "Availability unknown",
};
