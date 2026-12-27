import { useEffect, useMemo, useRef } from "react";
import type { Mesh, MeshBasicMaterial } from "three";
import { cityTexture, CITY_HEIGHT, CITY_RADIUS } from "./cityTexture";
import { EYES } from "./heights";
import { useGroundCloseness } from "./useGroundCloseness";

type Props = { floor: number; x: number; z: number };

// The evening view behind the windows: a picture on the inside of a big ring
// around the apartment. It fades in while the camera comes down into a room.
export default function Outside({ floor, x, z }: Props) {
  const ring = useRef<Mesh>(null);
  const texture = useMemo(() => cityTexture(floor), [floor]);
  useEffect(() => () => texture.dispose(), [texture]);

  useGroundCloseness((closeness) => {
    if (!ring.current) return;
    ring.current.visible = closeness > 0.01;
    (ring.current.material as MeshBasicMaterial).opacity = closeness;
  });

  return (
    <mesh ref={ring} position={[x, EYES, z]} visible={false} renderOrder={-1}>
      <cylinderGeometry args={[CITY_RADIUS, CITY_RADIUS, CITY_HEIGHT, 64, 1, true]} />
      {/* side 1 is the inside of the ring. */}
      <meshBasicMaterial map={texture} side={1} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
