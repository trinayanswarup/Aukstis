import { useEffect, useMemo } from "react";
import type { Room } from "@/lib/planLayouts";
import { edgeShadowTexture } from "./floorTexture";
import { CEILING } from "./heights";

// The ceiling of one room, with a round lamp. It only has an underside, so the
// camera can fly in through it.
export default function Ceiling({ room }: { room: Room }) {
  const { x, z, width, depth } = room;
  const shadow = useMemo(() => edgeShadowTexture(width, depth), [width, depth]);
  useEffect(() => () => shadow.dispose(), [shadow]);

  return (
    <group position={[x + width / 2, CEILING, z + depth / 2]} rotation-x={Math.PI / 2}>
      <mesh castShadow receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#ddd2c0" />
      </mesh>
      <mesh position-z={0.004}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial map={shadow} transparent opacity={0.7} depthWrite={false} />
      </mesh>
      <mesh position-z={0.012}>
        <circleGeometry args={[0.17, 40]} />
        <meshBasicMaterial color="#fffaf0" toneMapped={false} />
      </mesh>
    </group>
  );
}
