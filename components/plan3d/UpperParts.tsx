import { useRef, type ReactNode } from "react";
import type { Group } from "three";
import { CUT } from "./heights";
import { useGroundCloseness } from "./useGroundCloseness";

// Everything above the cut: the rest of the walls, the ceiling and the lamps.
// It grows out of the low walls while the camera comes down into a room.
export default function UpperParts({ children }: { children: ReactNode }) {
  const group = useRef<Group>(null);

  useGroundCloseness((closeness) => {
    if (!group.current) return;
    group.current.visible = closeness > 0.01;
    group.current.scale.y = Math.max(closeness, 0.01);
  });

  return (
    <group ref={group} position-y={CUT} visible={false}>
      <group position-y={-CUT}>{children}</group>
    </group>
  );
}
