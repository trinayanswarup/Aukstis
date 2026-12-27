import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import units from "@/data/units.json";
import { planLayouts } from "@/lib/planLayouts";
import { hasPhotos, roomPhoto } from "@/lib/roomPhotos";

test("floors with photos have one of every room, by day and in the evening", () => {
  for (const { floor, bedrooms } of units.filter((unit) => hasPhotos(unit.floor))) {
    for (const room of planLayouts[bedrooms].rooms.filter((room) => room.view)) {
      for (const time of ["day", "evening"] as const) {
        const photo = roomPhoto(floor, room.name, time);
        expect(existsSync(`public${photo}`), photo).toBe(true);
      }
    }
  }
});
