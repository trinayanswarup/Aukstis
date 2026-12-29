import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { BackSide, MathUtils, type Mesh, type MeshBasicMaterial, type Texture } from "three";

const RADIUS = 20;
// The strips are 6144 x 2634 pixels, so they reach this far up and down.
const HEIGHT = (2634 / 6144) * Math.PI * 2;

const FADE = 0.55; // seconds
// Going to another room, you glide this far towards the picture...
const GLIDE_OUT = { distance: 0.45 * RADIUS, seconds: 0.9 };
// ...and in the new room you glide the last part to the middle.
const GLIDE_IN = { distance: 0.3 * RADIUS, seconds: 1.1 };

type Props = {
  picture: Texture;
  // The direction in the middle of the picture.
  turn: number;
  // The first picture is there at once. Every next one fades in on top.
  fadesIn: boolean;
  arriving: boolean;
  leaving: boolean;
  order: number;
  onCovered: () => void;
};

// A realistic picture of a room, on the inside of a big ball around the camera.
// Moving the ball feels like walking through the room.
export default function Panorama(props: Props) {
  const { picture, turn, fadesIn, arriving, leaving, order, onCovered } = props;
  const mesh = useRef<Mesh>(null);
  const time = useRef({ arriving: arriving ? 0 : GLIDE_IN.seconds, leaving: 0, fade: fadesIn ? 0 : FADE });
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [invalidate, leaving, turn]);

  useFrame(({ camera }, passed) => {
    if (!mesh.current) return;
    const seconds = Math.min(passed, 0.05);
    const now = time.current;
    const before = { ...now };
    now.arriving = Math.min(now.arriving + seconds, GLIDE_IN.seconds);
    now.leaving = MathUtils.clamp(now.leaving + (leaving ? seconds : -seconds), 0, GLIDE_OUT.seconds);
    now.fade = Math.min(now.fade + seconds, FADE);

    const stillToCome = (1 - now.arriving / GLIDE_IN.seconds) ** 3 * GLIDE_IN.distance;
    const gone = MathUtils.smoothstep(now.leaving / GLIDE_OUT.seconds, 0, 1) * GLIDE_OUT.distance;
    const ahead = stillToCome - gone;
    const direction = camera.rotation.y;
    mesh.current.position.set(-Math.sin(direction) * ahead, 0, -Math.cos(direction) * ahead);
    (mesh.current.material as MeshBasicMaterial).opacity = MathUtils.smoothstep(now.fade / FADE, 0, 1);

    if (before.fade < FADE && now.fade === FADE) onCovered();
    if (now.fade !== before.fade || now.arriving !== before.arriving || now.leaving !== before.leaving) invalidate();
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
