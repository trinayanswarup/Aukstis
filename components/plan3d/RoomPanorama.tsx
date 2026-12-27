import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { BackSide, LinearFilter, MathUtils, type MeshBasicMaterial, SRGBColorSpace, type Texture } from "three";
import type { Room } from "@/lib/planLayouts";
import { EYES } from "./heights";
import { loadPicture } from "./loadPicture";
import { roomDirection } from "./walk";

const RADIUS = 20;
// The strips are 6144 x 2634 pixels, so they reach this far up and down.
const HEIGHT = (2634 / 6144) * Math.PI * 2;

type Props = {
  room: Room;
  src: string;
  shown: boolean;
  // Called with true once the picture covers everything behind it.
  onCover: (covered: boolean) => void;
};

// A realistic picture all around the place where visitors stand in a room. It lies
// over the 3D room, and fades in and out.
export default function RoomPanorama({ room, src, shown, onCover }: Props) {
  const picture = usePicture(src);
  const material = useRef<MeshBasicMaterial>(null);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [invalidate, picture, shown]);

  useFrame((_, seconds) => {
    if (!material.current) return;
    const { opacity } = material.current;
    const goal = shown ? 1 : 0;
    if (opacity === goal) return;
    let next = MathUtils.damp(opacity, goal, 8, Math.min(seconds, 0.05));
    if (Math.abs(next - goal) < 0.01) next = goal;
    material.current.opacity = next;
    if (opacity === 1) onCover(false);
    if (next === 1) onCover(true);
    invalidate();
  });

  if (!picture) return null;
  const { x, z } = roomDirection(room);
  return (
    // Mirrored, because you see the ball from the inside.
    <mesh
      position={[room.view![0], EYES, room.view![1]]}
      rotation-y={Math.atan2(x, z) + Math.PI / 2}
      scale-x={-1}
      renderOrder={10}
    >
      <sphereGeometry args={[RADIUS, 96, 48, 0, Math.PI * 2, (Math.PI - HEIGHT) / 2, HEIGHT]} />
      <meshBasicMaterial
        ref={material}
        map={picture}
        side={BackSide}
        transparent
        opacity={0}
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

// Loads a picture, and removes it from the graphics memory when it is not needed.
// It stays null when it can't be loaded, and then you see the 3D room.
function usePicture(src: string) {
  const [picture, setPicture] = useState<Texture | null>(null);

  useEffect(() => {
    let left = false;
    let loaded: Texture | undefined;
    loadPicture(src)
      .then((texture) => {
        if (left) return remove(texture);
        texture.colorSpace = SRGBColorSpace;
        texture.minFilter = LinearFilter;
        texture.generateMipmaps = false;
        loaded = texture;
        setPicture(texture);
      })
      .catch(() => {});
    return () => {
      left = true;
      if (loaded) remove(loaded);
    };
  }, [src]);

  return picture;
}

function remove(texture: Texture) {
  texture.dispose();
  (texture.image as ImageBitmap).close();
}
