import { MathUtils, type Camera } from "three";
import type { PlanLayout, Room } from "@/lib/planLayouts";
import { smoothWalk, walkPath } from "@/lib/walkPath";
import { directionTo, EYES, firstLook, shortestTurn } from "./direction";

const METRES_PER_SECOND = 2.8;
// You look at where you will be this many metres further on.
const LOOK_AHEAD = 1.2;
// This close to the end, you turn to what there is to see in the room.
const TURN_AT = 1.8;
const TURN_SPEED = 5;

export type Walk = {
  path: ReturnType<typeof smoothWalk>;
  length: number;
  duration: number;
  seconds: number;
  end: { turn: number; tilt: number };
};

export function startWalk(layout: PlanLayout, from: Room, to: Room): Walk {
  const path = smoothWalk(walkPath(layout, from, to), EYES);
  const length = path.getLength();
  const duration = MathUtils.clamp(length / METRES_PER_SECOND, 1.4, 3.6);
  return { path, length, duration, seconds: 0, end: firstLook(to) };
}

// Moves the camera a little further. Returns true when you have arrived.
export function walkOn(camera: Camera, walk: Walk, seconds: number) {
  walk.seconds += seconds;
  const progress = MathUtils.smoothstep(walk.seconds / walk.duration, 0, 1);
  const eyes = walk.path.getPoint(progress);
  camera.position.copy(eyes);

  let goal = walk.end.turn;
  if ((1 - progress) * walk.length > TURN_AT) {
    const next = walk.path.getPoint(Math.min(progress + LOOK_AHEAD / walk.length, 1));
    goal = directionTo(next.x - eyes.x, next.z - eyes.z);
  }
  const { x: tilt, y: turn } = camera.rotation;
  const left = shortestTurn(turn, goal);
  camera.rotation.set(
    MathUtils.damp(tilt, walk.end.tilt, TURN_SPEED, seconds),
    turn + left * (1 - Math.exp(-TURN_SPEED * seconds)),
    0,
    "YXZ",
  );
  // The last bit of turning goes on softly in the new picture.
  return progress === 1 && Math.abs(left) < 0.1;
}
