import { expect, test } from "vitest";
import { directionTo, firstLook, shortestTurn } from "@/components/rooms/direction";

// "+ 0" turns -0 into 0.
const degrees = (radians: number) => Math.round((radians * 180) / Math.PI) + 0;

test("directions: up the plan is 0, and more turns to the left", () => {
  expect(degrees(directionTo(0, -1))).toBe(0);
  expect(degrees(directionTo(-1, 0))).toBe(90);
  expect(degrees(directionTo(1, 0))).toBe(-90);
});

test("you always turn the short way round", () => {
  const turn = (from: number, to: number) =>
    degrees(shortestTurn((from * Math.PI) / 180, (to * Math.PI) / 180));
  expect(turn(170, -170)).toBe(20);
  expect(turn(-170, 170)).toBe(-20);
  expect(turn(0, 90)).toBe(90);
  expect(turn(720, 10)).toBe(10);
});

test("you look at the spot from the layout, slightly down", () => {
  const room = { name: "Room", x: 0, z: 0, width: 4, depth: 4, floor: "wood" as const };
  const { turn, tilt } = firstLook({ ...room, view: [3, 3, 1, 3] });
  expect(degrees(turn)).toBe(90);
  expect(tilt).toBeLessThan(0);
});
