import type { Room } from "@/lib/planLayouts";

// Directions are angles in radians, the way three.js turns a camera: 0 looks up
// the plan, and more turns to the left.

export function directionTo(x: number, z: number) {
  return Math.atan2(-x, -z);
}

// Where visitors look when they step into a room.
export function firstLook(room: Room) {
  const [x, z, lookX, lookZ] = room.view!;
  const distance = Math.hypot(lookX - x, lookZ - z);
  return { turn: directionTo(lookX - x, lookZ - z), tilt: Math.atan2(-0.35, distance) };
}

// The way to turn from one direction to another, never more than half a circle.
export function shortestTurn(from: number, to: number) {
  const circle = Math.PI * 2;
  return ((((to - from + Math.PI) % circle) + circle) % circle) - Math.PI;
}
