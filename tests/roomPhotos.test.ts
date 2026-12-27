import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import units from "@/data/units.json";
import { planLayouts } from "@/lib/planLayouts";
import { hasPhotos, roomPanorama, roomPhoto } from "@/lib/roomPhotos";

test("floors with photos have one of every room, by day and at night", () => {
  for (const { floor, bedrooms } of units.filter((unit) => hasPhotos(unit.floor))) {
    for (const room of planLayouts[bedrooms].rooms.filter((room) => room.view)) {
      for (const time of ["day", "night"] as const) {
        for (const picture of [roomPhoto, roomPanorama]) {
          const file = picture(floor, room.name, time);
          expect(existsSync(`public${file}`), file).toBe(true);
        }
      }
    }
  }
});
