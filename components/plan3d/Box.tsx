import { RoundedBox } from "@react-three/drei";

type Props = {
  // The corner with the lowest x, y and z. y is the height above the floor.
  at: [number, number, number];
  // Width (x), height (y) and depth (z), in metres.
  size: [number, number, number];
  color: string;
  // How round the edges are, in metres.
  round?: number;
};

// A box placed by its corner. Three.js places boxes by their middle, but the
// layouts are easier to read and write with corners.
export default function Box({ at, size, color, round = 0 }: Props) {
  const middle = at.map((start, i) => start + size[i] / 2) as [number, number, number];

  if (round > 0) {
    return (
      <RoundedBox position={middle} args={size} radius={round} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color={color} roughness={0.85} />
      </RoundedBox>
    );
  }
  return (
    <mesh position={middle} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );
}
