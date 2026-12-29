import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { BackSide, MathUtils, type Mesh, type MeshBasicMaterial, type Texture } from "three";

const RADIUS = 20;
// The strips are 6144 x 2634 pixels, so they reach this far up and down.
const HEIGHT = (2634 / 6144) * Math.PI * 2;
const FADE = 0.55; // seconds

type Props = {
  picture: Texture;
  // The direction in the middle of the picture.
  turn: number;
  // The first picture is there at once. Every next one fades in on top.
  fadesIn: boolean;
  order: number;
  onCovered: () => void;
};

// The realistic picture of a room, on the inside of a big ball around the visitor.
export default function Panorama({ picture, turn, fadesIn, order, onCovered }: Props) {
  const mesh = useRef<Mesh>(null);
  const time = useRef(fadesIn ? 0 : FADE);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [invalidate, turn]);

  useFrame(({ camera }, passed) => {
    if (!mesh.current) return;
    mesh.current.position.copy(camera.position);
    if (time.current === FADE) return;
    time.current = Math.min(time.current + Math.min(passed, 0.05), FADE);
    (mesh.current.material as MeshBasicMaterial).opacity = MathUtils.smoothstep(time.current / FADE, 0, 1);
    if (time.current === FADE) onCovered();
    invalidate();
  });

  return (
    // Mirrored, because you see the ball from the inside.
    <mesh ref={mesh} rotation-y={turn - Math.PI / 2} scale-x={-1} renderOrder={order}>
      <sphereGeometry args={[RADIUS, 96, 48, 0, Math.PI * 2, (Math.PI - HEIGHT) / 2, HEIGHT]} />
      <meshBasicMaterial
        map={picture}
        side={BackSide}
        transparent
        opacity={fadesIn ? 0 : 1}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}
