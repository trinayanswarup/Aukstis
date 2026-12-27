import { expect, test } from "vitest";
import units from "@/data/units.json";
import { roomImages } from "@/lib/images";
import { planLayouts, type PlanLayout } from "@/lib/planLayouts";
import { wallPieces } from "@/lib/wallPieces";

test("every apartment has a layout with the right number of bedrooms and bathrooms", () => {
  for (const unit of units) {
    const { rooms } = planLayouts[unit.bedrooms];
    expect(rooms.filter((room) => room.image === "Bedroom")).toHaveLength(unit.bedrooms);
    expect(rooms.filter((room) => room.image === "Bathroom")).toHaveLength(unit.bathrooms);
  }
});

test("the rooms fill the whole apartment, and their images exist", () => {
  const imageNames = [undefined, ...roomImages.map((image) => image.name)];
  for (const { rooms, width, depth } of Object.values(planLayouts)) {
    const roomArea = rooms.reduce((sum, room) => sum + room.width * room.depth, 0);
    expect(roomArea).toBeCloseTo(width * depth);
    for (const room of rooms) expect(imageNames).toContain(room.image);
  }
});

test("walls follow the rooms, with one shared wall, a door and a window", () => {
  const layout: PlanLayout = {
    width: 4,
    depth: 2,
    terrace: { x: 0, z: 0, width: 0, depth: 0 },
    rooms: [
      { name: "Left", x: 0, z: 0, width: 2, depth: 2, floor: "wood" },
      { name: "Right", x: 2, z: 0, width: 2, depth: 2, floor: "wood" },
    ],
    doors: [[2, 0.5, 2, 1.5]],
    windows: [[0, 0.5, 0, 1.5]],
    furniture: [],
  };
  const pieces = wallPieces(layout);
  const total = (kind: string) =>
    pieces.filter((piece) => piece.kind === kind).reduce((sum, piece) => sum + piece.length, 0);

  // Outside walls 12 m, plus 2 m between the rooms, minus a 1 m door and 1 m window.
  expect(total("wall")).toBe(12);
  expect(total("window")).toBe(1);
  expect(total("door")).toBe(1);
  // The door splits the wall between the rooms into two inside pieces.
  expect(pieces.filter((piece) => piece.kind === "wall" && !piece.outside)).toHaveLength(2);
});

test("visitors stand inside the apartment, and not inside furniture", () => {
  for (const { rooms, width, depth, furniture } of Object.values(planLayouts)) {
    for (const room of rooms.filter((room) => room.image)) {
      expect(room.view, room.name).toBeDefined();
      const [x, z] = room.view!;
      expect(x > 0.25 && x < width - 0.25 && z > 0.25 && z < depth - 0.25).toBe(true);
      for (const item of furniture) {
        if (item.kind === "rug" || !("depth" in item)) continue;
        const isInItem =
          x > item.x && x < item.x + item.width && z > item.z && z < item.z + item.depth;
        expect(isInItem, `${room.name}: ${item.kind}`).toBe(false);
      }
    }
  }
});

test("every picture hangs on a wall, not on a window or in a doorway", () => {
  for (const layout of Object.values(planLayouts)) {
    const walls = wallPieces(layout).filter((piece) => piece.kind === "wall");
    for (const item of layout.furniture) {
      if (item.kind !== "painting") continue;
      const across = item.along === "x" ? "z" : "x";
      const start = item[item.along] - item.width / 2;
      const wall = walls.find(
        (piece) =>
          piece.along === item.along &&
          Math.abs(piece[across] - item[across]) < 0.2 &&
          piece[item.along] <= start &&
          piece[item.along] + piece.length >= start + item.width,
      );
      expect(wall, `${item.art} at ${item.x}, ${item.z}`).toBeDefined();
    }
  }
});
