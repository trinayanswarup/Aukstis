import type { Furniture } from "@/lib/planLayouts";
import Box from "./Box";
import { painting } from "./pictures";

const HEIGHT = 0.75;
const MIDDLE = 1.6;
const FRAME = 0.03;

// A framed picture on a wall.
export default function Painting({ x, z, width, along, art }: Extract<Furniture, { kind: "painting" }>) {
  return (
    // Inside this group, x always runs along the wall.
    <group position={[x, MIDDLE, z]} rotation-y={along === "x" ? 0 : Math.PI / 2}>
      <Box
        at={[-width / 2 - FRAME, -HEIGHT / 2 - FRAME, -0.02]}
        size={[width + FRAME * 2, HEIGHT + FRAME * 2, 0.04]}
        color="#4a3a2f"
      />
      {/* The picture is on both sides. The wall hides the one at the back. */}
      <mesh>
        <boxGeometry args={[width, HEIGHT, 0.046]} />
        <meshStandardMaterial map={painting(art)} roughness={0.9} />
      </mesh>
    </group>
  );
}
