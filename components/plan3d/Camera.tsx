import { CameraControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { MathUtils, PerspectiveCamera, Spherical, Vector3 } from "three";
import type { Line, PlanLayout, Room } from "@/lib/planLayouts";
import { CUT, EYES } from "./heights";
import { roomDirection, startWalk, walkOn, type Walk } from "./walk";

const DEGREES = Math.PI / 180;
export const PLAN_FIELD_OF_VIEW = 30;
const ROOM_FIELD_OF_VIEW = 62;

// How the camera looks at the whole plan: how far it turns and leans over.
const TURN = -25 * DEGREES;
const LEAN = 42 * DEGREES;

// The buttons cover this many pixels at the bottom.
const BUTTONS = 112;

// On the way into and out of a room, the camera first goes to this height above
// it, so that it never flies through the walls. After this many milliseconds it
// continues.
const FLY_HEIGHT = 7;
const FLY_PAUSE = 450;

type Props = {
  layout: PlanLayout;
  room?: Room;
  // Called with the name of the room once the camera stands in it, and with null
  // once it is back above the plan.
  onArrive: (roomName: string | null) => void;
};

// Looks at the whole apartment, stands inside one room, or walks to the next one.
export default function Camera({ layout, room, onArrive }: Props) {
  const controls = useRef<CameraControls>(null);
  const isFirstView = useRef(true);
  const lastRoom = useRef<Room | undefined>(undefined);
  const walk = useRef<Walk | null>(null);
  const { width, height } = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);

  // A room needs a wider view than the plan, which is seen from far away.
  useFrame(({ camera, invalidate }, seconds) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const target = room ? ROOM_FIELD_OF_VIEW : PLAN_FIELD_OF_VIEW;
    if (camera.fov === target) return;
    camera.fov = MathUtils.damp(camera.fov, target, 3, Math.min(seconds, 0.05));
    if (Math.abs(camera.fov - target) < 0.05) camera.fov = target;
    camera.updateProjectionMatrix();
    invalidate();
  });

  useFrame(({ invalidate }, seconds) => {
    if (!controls.current || !walk.current || !room) return;
    invalidate();
    if (!walkOn(controls.current, walk.current, Math.min(seconds, 0.05))) return;
    walk.current = null;
    standInRoom(controls.current, room, false);
    onArrive(room.name);
  });

  useEffect(() => {
    const camera = controls.current;
    if (!camera) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fly = !calm && !isFirstView.current;

    // Dragging only turns the view, so visitors can't get lost.
    camera.mouseButtons.right = 0;
    camera.mouseButtons.middle = 0;
    camera.touches.two = 0;
    camera.smoothTime = 0.35;
    // Arrived means closer than 5 cm. The last few centimetres take long.
    camera.restThreshold = 0.05;

    const startFromTop = isFirstView.current && !calm;
    let changedAgain = false;
    async function arrive() {
      if (!camera) return;
      if (room?.view) {
        await standInRoom(camera, room, fly);
      } else {
        showPlan(camera, layout, width / height, 1 - BUTTONS / height, fly, startFromTop);
      }
      if (!changedAgain) onArrive(room?.name ?? null);
    }

    // The view also changes when the window gets another size. That needs no flight.
    const changedRoom = room !== lastRoom.current;
    const previousRoom = lastRoom.current;
    const wasWalking = walk.current !== null;
    const passRoom = room?.view ?? previousRoom?.view;
    isFirstView.current = false;
    lastRoom.current = room;
    walk.current = null;

    let timer: ReturnType<typeof setTimeout> | undefined;
    if (!fly || !changedRoom || !passRoom) {
      arrive();
    } else if (room && previousRoom && !wasWalking) {
      walk.current = startWalk(camera, layout, previousRoom, room);
      invalidate();
    } else {
      lookFromAbove(camera, passRoom);
      timer = setTimeout(arrive, FLY_PAUSE);
    }
    return () => {
      changedAgain = true;
      clearTimeout(timer);
    };
  }, [layout, room, width, height, onArrive, invalidate]);

  return <CameraControls ref={controls} />;
}

function lookFromAbove(camera: CameraControls, [x, z, lookX, lookZ]: Line) {
  camera.normalizeRotations();
  camera.setFocalOffset(0, 0, 0, true);
  camera.setLookAt(x, FLY_HEIGHT, z, lookX, 0, lookZ, true);
}

function standInRoom(camera: CameraControls, room: Room, fly: boolean) {
  const [x, z] = room.view!;
  const eyes = new Vector3(x, EYES, z);
  // Turning happens around a point right in front of your eyes, so that it feels
  // like turning your head.
  const ahead = roomDirection(room).setLength(0.01).add(eyes);

  camera.minDistance = 0.01;
  camera.minPolarAngle = 60 * DEGREES;
  camera.maxPolarAngle = 125 * DEGREES;
  camera.azimuthRotateSpeed = -0.3;
  camera.polarRotateSpeed = -0.3;
  camera.mouseButtons.wheel = 0;

  camera.normalizeRotations();
  camera.setFocalOffset(0, 0, 0, fly);
  return camera.setLookAt(...eyes.toArray(), ...ahead.toArray(), fly);
}

function showPlan(
  camera: CameraControls,
  layout: PlanLayout,
  aspect: number,
  freeHeight: number,
  fly: boolean,
  startFromTop: boolean,
) {
  const distance = distanceToFit(layout, aspect, freeHeight);
  const middle = new Vector3((layout.width + layout.terrace.x) / 2, 0, layout.depth / 2);
  const leaning = new Vector3().setFromSphericalCoords(distance, LEAN, TURN).add(middle);

  camera.minDistance = distance * 0.5;
  camera.maxDistance = distance * 1.3;
  camera.minPolarAngle = 0;
  camera.maxPolarAngle = 60 * DEGREES;
  camera.azimuthRotateSpeed = 1;
  camera.polarRotateSpeed = 1;
  camera.mouseButtons.wheel = 16; // Zoom.

  // Move the plan up a little, to the middle of the space above the buttons.
  const up = (1 - freeHeight) * Math.tan((PLAN_FIELD_OF_VIEW / 2) * DEGREES) * distance;
  camera.normalizeRotations();
  camera.setFocalOffset(0, up, 0, fly);

  if (startFromTop) {
    // Begin straight above, like the flat plan, and then lean over.
    camera.setLookAt(middle.x, distance, middle.z + 0.001, ...middle.toArray(), false);
    camera.rotateTo(TURN, LEAN, true);
  } else {
    camera.setLookAt(...leaning.toArray(), ...middle.toArray(), fly);
  }
}

// How far away the camera must be to see every corner of the apartment.
function distanceToFit({ width, depth, terrace }: PlanLayout, aspect: number, freeHeight: number) {
  const slope = Math.tan((PLAN_FIELD_OF_VIEW / 2) * DEGREES);
  const slopeUp = slope * freeHeight;
  const slopeSide = slope * aspect;

  // The three directions as the camera sees them.
  const towardCamera = new Vector3().setFromSpherical(new Spherical(1, LEAN, TURN));
  const right = new Vector3(0, 1, 0).cross(towardCamera).normalize();
  const up = towardCamera.clone().cross(right);

  let distance = 0;
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      for (const y of [-0.3, CUT]) {
        const corner = new Vector3((x * (width - terrace.x)) / 2, y, (z * depth) / 2);
        const near = corner.dot(towardCamera);
        distance = Math.max(
          distance,
          near + Math.abs(corner.dot(right)) / slopeSide,
          near + Math.abs(corner.dot(up)) / slopeUp,
        );
      }
    }
  }
  return distance * 1.05; // A little space around it.
}
