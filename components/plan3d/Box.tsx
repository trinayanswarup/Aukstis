import { useEffect, useMemo } from "react";
import { boxGeometry } from "./geometry";
import Surface, { type MaterialName } from "./Surface";

type Props = {
  // The corner with the lowest x, y and z. y is the height above the floor.
  at: [number, number, number];
  // Width (x), height (y) and depth (z), in metres.
  size: [number, number, number];
  color: string;
  // How round the edges are, in metres.
  round?: number;
  // A real material, in the colour above. Without it, the box is just painted.
  material?: MaterialName;
};

// A box placed by its corner. Three.js places boxes by their middle, but the
// layouts are easier to read and write with corners.
export default function Box({ at, size, color, round = 0, material }: Props) {
  const middle = at.map((start, i) => start + size[i] / 2) as [number, number, number];

  const [width, height, depth] = size;
  const geometry = useMemo(() => boxGeometry([width, height, depth], round), [width, height, depth, round]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} position={middle} castShadow receiveShadow>
      {material ? (
        <Surface name={material} color={color} />
      ) : (
        <meshStandardMaterial color={color} roughness={0.85} />
      )}
    </mesh>
  );
}
