import { CameraControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Spherical, Vector3 } from "three";
import type { PlanLayout } from "@/lib/planLayouts";

export const FIELD_OF_VIEW = 30;

const DEGREES = Math.PI / 180;
// Where the camera ends up: how far it turns, and how far it leans over.
const TURN = -25 * DEGREES;
const LEAN = 42 * DEGREES;

// The camera starts straight above the apartment, like the flat plan, and then
// leans over to show it in 3D. After that, dragging turns it.
export default function Camera({ layout }: { layout: PlanLayout }) {
  const controls = useRef<CameraControls>(null);
  const aspect = useThree((state) => state.size.width / state.size.height);

  useEffect(() => {
    const camera = controls.current;
    if (!camera) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const middleX = (layout.width + layout.terrace.x) / 2;
    const middleZ = layout.depth / 2;
    const distance = distanceToFit(layout, aspect);

    camera.minDistance = distance * 0.5;
    camera.maxDistance = distance * 1.3;
    // Dragging only turns the model, so visitors can't push it out of view.
    camera.mouseButtons.right = 0;
    camera.mouseButtons.middle = 0;
    camera.touches.two = 0;

    camera.setLookAt(middleX, distance, middleZ + 0.001, middleX, 0, middleZ, false);
    camera.smoothTime = 0.7;
    camera.rotateTo(TURN, LEAN, !calm);
  }, [layout, aspect]);

  return <CameraControls ref={controls} minPolarAngle={0} maxPolarAngle={60 * DEGREES} />;
}

// How far away the camera must be to see every corner of the apartment.
function distanceToFit({ width, depth, terrace }: PlanLayout, aspect: number) {
  const slopeUp = Math.tan((FIELD_OF_VIEW / 2) * DEGREES);
  const slopeSide = slopeUp * aspect;

  // The three directions as the camera sees them.
  const towardCamera = new Vector3().setFromSpherical(new Spherical(1, LEAN, TURN));
  const right = new Vector3(0, 1, 0).cross(towardCamera).normalize();
  const up = towardCamera.clone().cross(right);

  let distance = 0;
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      for (const y of [-0.3, 1.4]) {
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
