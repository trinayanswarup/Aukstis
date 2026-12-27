import { CameraControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { MathUtils, PerspectiveCamera, Spherical, Vector3 } from "three";
import type { Line, PlanLayout, Room } from "@/lib/planLayouts";
import { CUT, EYES } from "./heights";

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
const FLY_PAUSE = 750;

// Looks at the whole apartment, or stands inside one room.
export default function Camera({ layout, room }: { layout: PlanLayout; room?: Room }) {
  const controls = useRef<CameraControls>(null);
  const isFirstView = useRef(true);
  const lastRoom = useRef<Room | undefined>(undefined);
  const { width, height } = useThree((state) => state.size);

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

  useEffect(() => {
    const camera = controls.current;
    if (!camera) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fly = !calm && !isFirstView.current;

    // Dragging only turns the view, so visitors can't get lost.
    camera.mouseButtons.right = 0;
    camera.mouseButtons.middle = 0;
    camera.touches.two = 0;
    camera.smoothTime = 0.55;

    const startFromTop = isFirstView.current && !calm;
    function arrive() {
      if (!camera) return;
      if (room?.view) standInRoom(camera, room.view, fly);
      else showPlan(camera, layout, width / height, 1 - BUTTONS / height, fly, startFromTop);
    }

    // The view also changes when the window gets another size. That needs no flight.
    const changedRoom = room !== lastRoom.current;
    const passRoom = room?.view ?? lastRoom.current?.view;
    isFirstView.current = false;
    lastRoom.current = room;

    if (!fly || !changedRoom || !passRoom) return arrive();
    lookFromAbove(camera, passRoom);
    const timer = setTimeout(arrive, FLY_PAUSE);
    return () => clearTimeout(timer);
  }, [layout, room, width, height]);

  return <CameraControls ref={controls} />;
}

function lookFromAbove(camera: CameraControls, [x, z, lookX, lookZ]: Line) {
  camera.normalizeRotations();
  camera.setFocalOffset(0, 0, 0, true);
  camera.setLookAt(x, FLY_HEIGHT, z, lookX, 0, lookZ, true);
}

function standInRoom(camera: CameraControls, view: Line, fly: boolean) {
  const [x, z, lookX, lookZ] = view;
  const eyes = new Vector3(x, EYES, z);
  // Turning happens around a point right in front of your eyes, so that it feels
  // like turning your head.
  const ahead = new Vector3(lookX, 1.15, lookZ).sub(eyes).setLength(0.01).add(eyes);

  camera.minDistance = 0.01;
  camera.minPolarAngle = 60 * DEGREES;
  camera.maxPolarAngle = 125 * DEGREES;
  camera.azimuthRotateSpeed = -0.3;
  camera.polarRotateSpeed = -0.3;
  camera.mouseButtons.wheel = 0;

  camera.normalizeRotations();
  camera.setFocalOffset(0, 0, 0, fly);
  camera.setLookAt(...eyes.toArray(), ...ahead.toArray(), fly);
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
