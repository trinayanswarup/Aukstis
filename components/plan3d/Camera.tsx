import { CameraControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Spherical, Vector3 } from "three";
import type { PlanLayout, Room } from "@/lib/planLayouts";
import { CUT } from "./heights";

const DEGREES = Math.PI / 180;
export const FIELD_OF_VIEW = 30;
const SLOPE = Math.tan((FIELD_OF_VIEW / 2) * DEGREES);

// How the camera looks at the whole plan: how far it turns and leans over.
const TURN = -25 * DEGREES;
const LEAN = 42 * DEGREES;

// The buttons cover this many pixels at the top and at the bottom.
const TOP = 72;
const BOTTOM = 112;

type Props = {
  layout: PlanLayout;
  // The room the visitor opens. The camera moves towards it while its realistic
  // picture fades in.
  room?: Room;
  // How many pixels on the right are covered by the panel.
  covered: number;
  // One more every time the visitor asks for the first view again.
  resets: number;
};

// Looks down at the whole apartment.
export default function Camera({ layout, room, covered, resets }: Props) {
  const controls = useRef<CameraControls>(null);
  const isFirstView = useRef(true);
  const lastRoom = useRef<Room | undefined>(undefined);
  const { width, height } = useThree((state) => state.size);

  useEffect(() => {
    const camera = controls.current;
    if (!camera) return;
    const cameFromRoom = lastRoom.current !== undefined;
    lastRoom.current = room;
    // From one room to the next, the plan stays out of sight. Leave it alone.
    if (room && cameFromRoom) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startFromTop = isFirstView.current && !calm;
    const fly = !isFirstView.current && !calm;
    isFirstView.current = false;

    const distance = distanceToFit(layout, (width - covered) / height, 1 - (TOP + BOTTOM) / height);
    camera.minDistance = distance * 0.3;
    camera.maxDistance = distance * 1.3;
    camera.minPolarAngle = 0;
    camera.maxPolarAngle = 60 * DEGREES;
    // Dragging only turns the plan, so visitors can't get lost.
    camera.mouseButtons.right = 0;
    camera.mouseButtons.middle = 0;
    camera.touches.two = 0;
    camera.smoothTime = 0.35;

    if (room) {
      camera.setFocalOffset(0, 0, 0, fly);
      camera.moveTo(room.x + room.width / 2, 0, room.z + room.depth / 2, fly);
      camera.dollyTo(distance * 0.4, fly);
      return;
    }

    // Move the plan a little, to the middle of the space between the buttons.
    const up = ((BOTTOM - TOP) / height) * SLOPE * distance;
    const middle = new Vector3((layout.width + layout.terrace.x) / 2, 0, layout.depth / 2);
    camera.normalizeRotations();
    camera.setFocalOffset(0, up, 0, fly);
    if (startFromTop) {
      // Begin straight above, like the flat plan, and then lean over.
      camera.setLookAt(middle.x, distance, middle.z + 0.001, ...middle.toArray(), false);
      camera.rotateTo(TURN, LEAN, true);
    } else {
      const position = new Vector3().setFromSphericalCoords(distance, LEAN, TURN).add(middle);
      camera.setLookAt(...position.toArray(), ...middle.toArray(), fly);
    }
  }, [layout, room, covered, resets, width, height]);

  return <CameraControls ref={controls} />;
}

// How far away the camera must be to see every corner of the apartment.
function distanceToFit({ width, depth, terrace }: PlanLayout, aspect: number, freeHeight: number) {
  const slopeUp = SLOPE * freeHeight;
  const slopeSide = SLOPE * aspect;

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
