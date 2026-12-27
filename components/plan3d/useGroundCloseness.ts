import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { MathUtils } from "three";

// Calls "apply" with 0 while the camera looks at the plan from far above, and
// with 1 once it has come down to eye level in a room.
export function useGroundCloseness(apply: (closeness: number) => void) {
  const last = useRef(-1);

  useFrame(({ camera }) => {
    const closeness = 1 - MathUtils.smoothstep(camera.position.y, 1.7, 5);
    if (closeness === last.current) return;
    last.current = closeness;
    apply(closeness);
  });
}
