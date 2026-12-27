import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { planLayouts } from "@/lib/planLayouts";
import { hasPhotos, roomPanorama, roomPhoto } from "@/lib/roomPhotos";

test("layouts with photos have one of every room, by day and at night", () => {
  for (const bedrooms of [1, 2, 3, 4].filter(hasPhotos)) {
    for (const room of planLayouts[bedrooms].rooms.filter((room) => room.view)) {
      for (const time of ["day", "night"] as const) {
        for (const picture of [roomPhoto, roomPanorama]) {
          const file = picture(bedrooms, room.name, time);
          expect(existsSync(`public${file}`), file).toBe(true);
        }
      }
    }
  }
});
