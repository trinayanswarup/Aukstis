import { CurvePath, LineCurve3, QuadraticBezierCurve3, Vector3 } from "three";
import type { PlanLayout, Room } from "./planLayouts";

// A spot on the floor, in metres: x, z.
export type Spot = [number, number];

// How far in front of a door, and behind it, you walk straight.
const DOORSTEP = 0.45;

// The way from where you stand to a room: through every door in between, up to
// the place where visitors stand in that room.
export function walkPath(layout: PlanLayout, from: Room, to: Room): Spot[] {
  const path: Spot[] = [[from.view![0], from.view![1]]];
  const rooms = roomsInBetween(layout, from, to);

  for (let i = 0; i < rooms.length - 1; i++) {
    const [x1, z1, x2, z2] = openingBetween(layout, rooms[i], rooms[i + 1])!;
    const [x, z] = path[path.length - 1];
    if (z1 === z2) {
      // The opening runs along x, so you walk along z.
      const across = stayInside(x, x1, x2);
      const step = rooms[i].z < rooms[i + 1].z ? DOORSTEP : -DOORSTEP;
      path.push([across, z1 - step], [across, z1 + step]);
    } else {
      const across = stayInside(z, z1, z2);
      const step = rooms[i].x < rooms[i + 1].x ? DOORSTEP : -DOORSTEP;
      path.push([x1 - step, across], [x1 + step, across]);
    }
  }
  return [...path, [to.view![0], to.view![1]]];
}

// The rooms you pass, with the first and the last one, found by looking one door further each time.
export function roomsInBetween(layout: PlanLayout, from: Room, to: Room) {
  const routes: Room[][] = [[from]];
  const seen = new Set([from]);

  for (const route of routes) {
    const last = route[route.length - 1];
    if (last === to) return route;
    for (const next of layout.rooms) {
      if (seen.has(next) || !openingBetween(layout, last, next)) continue;
      seen.add(next);
      routes.push([...route, next]);
    }
  }
  throw new Error(`There is no way from ${from.name} to ${to.name}`);
}

// The part of a door that lies between two rooms, or undefined if there is none.
function openingBetween({ doors }: PlanLayout, a: Room, b: Room) {
  for (const [x1, z1, x2, z2] of doors) {
    const left = Math.max(x1, a.x, b.x);
    const right = Math.min(x2, a.x + a.width, b.x + b.width);
    const top = Math.max(z1, a.z, b.z);
    const bottom = Math.min(z2, a.z + a.depth, b.z + b.depth);
    const wideEnough = Math.max(right - left, bottom - top) > 0.6;
    if (left <= right && top <= bottom && wideEnough) return [left, top, right, bottom];
  }
}

// The nearest place in an opening, but not too close to its sides.
function stayInside(value: number, from: number, to: number) {
  const side = Math.min(0.5, (to - from) / 2);
  return Math.min(Math.max(value, from + side), to - side);
}

// The same way as a smooth line at one height. Its corners are cut off, always on
// the inside, so the line never touches a wall that the path avoids.
export function smoothWalk(path: Spot[], height: number) {
  const spots = path.map(([x, z]) => new Vector3(x, height, z));
  const curve = new CurvePath<Vector3>();
  let start = spots[0];

  for (let i = 1; i < spots.length - 1; i++) {
    const halfway = spots[i].clone().lerp(spots[i + 1], 0.5);
    curve.add(new QuadraticBezierCurve3(start, spots[i], halfway));
    start = halfway;
  }
  curve.add(new LineCurve3(start, spots[spots.length - 1]));
  return curve;
}
