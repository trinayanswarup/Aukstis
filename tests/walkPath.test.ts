import { expect, test } from "vitest";
import { planLayouts } from "@/lib/planLayouts";
import { wallPieces } from "@/lib/wallPieces";
import { smoothWalk, walkPath } from "@/lib/walkPath";

test("you can walk between all rooms without going through walls or closets", () => {
  for (const [bedrooms, layout] of Object.entries(planLayouts)) {
    const rooms = layout.rooms.filter((room) => room.view);
    const walls = wallPieces(layout).filter((piece) => piece.kind !== "door");
    const closets = layout.furniture.flatMap((item) => (item.kind === "closet" ? [item] : []));

    for (const from of rooms) {
      for (const to of rooms) {
        if (from === to) continue;
        const walk = smoothWalk(walkPath(layout, from, to), 1.5);
        const name = `${bedrooms} bedrooms, ${from.name} to ${to.name}`;

        for (const { x, z } of walk.getSpacedPoints(200)) {
          for (const wall of walls) {
            const isAtWall =
              wall.along === "x"
                ? Math.abs(z - wall.z) < 0.12 && x > wall.x && x < wall.x + wall.length
                : Math.abs(x - wall.x) < 0.12 && z > wall.z && z < wall.z + wall.length;
            expect(isAtWall, `${name}: wall at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBe(false);
          }
          for (const { x: left, z: top, width, depth } of closets) {
            const isInCloset = x > left && x < left + width && z > top && z < top + depth;
            expect(isInCloset, `${name}: closet at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBe(false);
          }
        }
      }
    }
  }
});
