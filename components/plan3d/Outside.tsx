import { useEffect, useMemo, useRef } from "react";
import { BackSide, CylinderGeometry, type Mesh, type MeshBasicMaterial } from "three";
import { viewFrom, type View } from "@/lib/views";
import { EYES } from "./heights";
import { useGroundCloseness } from "./useGroundCloseness";
import { usePhoto } from "./usePhoto";

const RADIUS = 60;
const HEIGHT = 110;

type Props = { floor: number; x: number; z: number };

// The view behind the windows: a photo of Vilnius on the inside of a big ring
// around the apartment. It fades in while the camera comes down into a room.
export default function Outside({ floor, x, z }: Props) {
  const view = viewFrom(floor);
  const ring = useRef<Mesh>(null);
  const photo = usePhoto(view.photo);

  const geometry = useMemo(() => {
    const { width, height } = (photo?.image as HTMLImageElement | undefined) ?? { width: 3, height: 1 };
    return ringGeometry(view, height / width);
  }, [photo, view]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useGroundCloseness((closeness) => {
    if (!ring.current) return;
    ring.current.visible = closeness > 0.01;
    (ring.current.material as MeshBasicMaterial).opacity = closeness;
  });

  return (
    <mesh ref={ring} geometry={geometry} position={[x, EYES, z]} visible={false} renderOrder={-1}>
      <meshBasicMaterial
        key={photo ? "photo" : "plain"}
        map={photo}
        color={photo ? "#ffffff" : "#7f8c99"}
        side={BackSide}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

// The photo covers half of the ring and its mirror image covers the other half,
// so there is no visible joint. The horizon is at the height of your eyes.
function ringGeometry(view: View, heightPerWidth: number) {
  const ring = new CylinderGeometry(RADIUS, RADIUS, HEIGHT, 64, 1, true);
  const photoHeight = Math.PI * RADIUS * heightPerWidth;

  const { position, uv } = ring.attributes;
  for (let i = 0; i < position.count; i++) {
    // Turned so that the real side, not the mirrored one, is behind most windows.
    const across = 1.75 - uv.getX(i) * 2;
    const up = 1 - view.horizon + position.getY(i) / photoHeight;
    uv.setXY(i, across, up);
  }
  return ring;
}
