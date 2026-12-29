import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { MathUtils, PerspectiveCamera } from "three";

// Keeps the middle of the view in the middle of the part that you can see, next to
// the panel. It moves softly when the panel opens or closes.
export default function ViewShift({ covered }: { covered: number }) {
  const shift = useRef(covered / 2);
  const last = useRef("");
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [invalidate, covered]);

  useFrame(({ camera, size, invalidate }, seconds) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const goal = covered / 2;
    const next = MathUtils.damp(shift.current, goal, 8, Math.min(seconds, 0.05));
    shift.current = Math.abs(next - goal) < 0.5 ? goal : next;

    const view = `${size.width},${size.height},${shift.current}`;
    if (view === last.current) return;
    last.current = view;
    camera.setViewOffset(size.width, size.height, shift.current, 0, size.width, size.height);
    invalidate();
  });
  return null;
}
