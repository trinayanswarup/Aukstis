import type { CameraControls } from "@react-three/drei";
import { MathUtils, Vector3 } from "three";
import type { PlanLayout, Room } from "@/lib/planLayouts";
import { smoothWalk, walkPath } from "@/lib/walkPath";
import { EYES } from "./heights";

const METRES_PER_SECOND = 2.4;
// You look at where you will be this many metres further on.
const LOOK_AHEAD = 1;
// This close to the end, you turn to what there is to see in the room.
const TURN_AT = 1.6;

export type Walk = {
  path: ReturnType<typeof smoothWalk>;
  length: number;
  duration: number;
  seconds: number;
  // Which way you look now and at the end, as angles: around, and up or down.
  around: number;
  up: number;
  endAround: number;
  endUp: number;
};

export function startWalk(controls: CameraControls, layout: PlanLayout, from: Room, to: Room): Walk {
  const path = smoothWalk(walkPath(layout, from, to), EYES);
  const length = path.getLength();
  const now = controls.getTarget(new Vector3()).sub(controls.getPosition(new Vector3())).normalize();
  const end = roomDirection(to);
  return {
    path,
    length,
    duration: MathUtils.clamp(length / METRES_PER_SECOND, 1.6, 4.5),
    seconds: 0,
    around: Math.atan2(now.x, now.z),
    up: Math.asin(now.y),
    endAround: Math.atan2(end.x, end.z),
    endUp: Math.asin(end.y),
  };
}

// Moves a little further. Returns true when you have arrived.
export function walkOn(controls: CameraControls, walk: Walk, seconds: number) {
  walk.seconds += seconds;
  const progress = MathUtils.smoothstep(walk.seconds / walk.duration, 0, 1);
  const eyes = walk.path.getPoint(progress);
  const isNearEnd = (1 - progress) * walk.length < TURN_AT;

  let around = walk.endAround;
  if (!isNearEnd) {
    const next = walk.path.getPoint(Math.min(progress + LOOK_AHEAD / walk.length, 1)).sub(eyes);
    around = Math.atan2(next.x, next.z);
  }
  const turn = shortestTurn(walk.around, around);
  walk.around += turn * (1 - Math.exp(-4 * seconds));
  walk.up = MathUtils.damp(walk.up, walk.endUp, 4, seconds);

  const ahead = new Vector3(
    Math.sin(walk.around) * Math.cos(walk.up),
    Math.sin(walk.up),
    Math.cos(walk.around) * Math.cos(walk.up),
  );
  controls.setLookAt(...eyes.toArray(), ...ahead.multiplyScalar(0.01).add(eyes).toArray(), false);
  return progress === 1 && Math.abs(turn) < 0.004;
}

// The direction in which visitors look when they stand in a room.
export function roomDirection(room: Room) {
  const [x, z, lookX, lookZ] = room.view!;
  return new Vector3(lookX - x, 1.15 - EYES, lookZ - z).normalize();
}

// The angle between two directions, never more than half a circle.
function shortestTurn(from: number, to: number) {
  return MathUtils.euclideanModulo(to - from + Math.PI, Math.PI * 2) - Math.PI;
}
