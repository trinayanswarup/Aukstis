import { BoxGeometry, PlaneGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Shapes whose texture positions are in metres, so that a photo of wood or tiles
// has its real size on every shape.

export function boxGeometry([width, height, depth]: [number, number, number], round: number) {
  const box =
    round > 0 ? new RoundedBoxGeometry(width, height, depth, 3, round) : new BoxGeometry(width, height, depth);

  // The points come side by side: right, left, top, bottom, front, back. Each side
  // lies along two directions. Wood grain runs along the longer one.
  const x = { size: width, get: (i: number) => position.getX(i) };
  const y = { size: height, get: (i: number) => position.getY(i) };
  const z = { size: depth, get: (i: number) => position.getZ(i) };
  const { position, uv } = box.attributes;
  const pointsPerSide = position.count / 6;

  for (let i = 0; i < position.count; i++) {
    const side = Math.floor(i / pointsPerSide);
    const [a, b] = side < 2 ? [z, y] : side < 4 ? [x, z] : [x, y];
    const [long, short] = a.size > b.size ? [a, b] : [b, a];
    uv.setXY(i, long.get(i), short.get(i));
  }
  return box;
}

// A flat, upright sheet from one height to another.
export function sheetGeometry(width: number, from: number, to: number, pieces = 1) {
  const sheet = new PlaneGeometry(width, to - from, pieces, 1);
  sheet.translate(0, (from + to) / 2, 0);

  const { position, uv } = sheet.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i), position.getY(i));
  return sheet;
}

// A floor. The pattern is measured from the corner of the apartment, so it runs
// on from one room to the next.
export function floorGeometry(x: number, z: number, width: number, depth: number) {
  const floor = new PlaneGeometry(width, depth);
  floor.rotateX(-Math.PI / 2);
  floor.translate(x + width / 2, 0, z + depth / 2);

  const { position, uv } = floor.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i), -position.getZ(i));
  return floor;
}
