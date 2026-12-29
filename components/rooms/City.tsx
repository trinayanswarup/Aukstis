import { useEffect, useMemo } from "react";
import { BackSide, CylinderGeometry, MirroredRepeatWrapping, type Texture } from "three";
import type { PlanLayout } from "@/lib/planLayouts";
import type { Time } from "@/lib/roomPhotos";
import { EYES } from "./direction";
import { loadPicture } from "./loadPicture";

const RADIUS = 60;
const HEIGHT = 110;
const HORIZON = 0.43; // How far down the photo the horizon is.

// The photo of Vilnius that is also behind the windows of the realistic rooms.
export function cityPhoto(time: Time) {
  return `/images/3d/vilnius-${time === "day" ? "day" : "dusk"}.webp`;
}

export async function loadCity(time: Time) {
  const photo = await loadPicture(cityPhoto(time));
  photo.wrapS = MirroredRepeatWrapping;
  return photo;
}

// The view outside during a walk: the photo on the inside of a big ring around the
// apartment. It lies exactly where the realistic pictures show it.
export default function City({ layout, photo }: { layout: PlanLayout; photo: Texture }) {
  const ring = useMemo(() => {
    const { width, height } = photo.image as ImageBitmap;
    return ringGeometry(height / width);
  }, [photo]);
  useEffect(() => () => ring.dispose(), [ring]);

  return (
    <mesh geometry={ring} position={[layout.width / 2, EYES, layout.depth / 2]} renderOrder={2}>
      <meshBasicMaterial map={photo} side={BackSide} />
    </mesh>
  );
}

// The photo covers half of the ring and its mirror image covers the other half,
// so there is no visible joint. The horizon is at the height of your eyes.
function ringGeometry(heightPerWidth: number) {
  const ring = new CylinderGeometry(RADIUS, RADIUS, HEIGHT, 64, 1, true);
  const photoHeight = Math.PI * RADIUS * heightPerWidth;

  const { position, uv } = ring.attributes;
  for (let i = 0; i < position.count; i++) {
    // Turned so that the real side, not the mirrored one, is behind most windows.
    const across = 1.75 - uv.getX(i) * 2;
    const up = 1 - HORIZON + position.getY(i) / photoHeight;
    uv.setXY(i, across, up);
  }
  return ring;
}
