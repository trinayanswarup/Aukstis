import type { Area } from "@/lib/planLayouts";
import Box from "./Box";

const BOARD = 0.25;

// The terrace on the left side: wooden boards and a glass railing.
export default function Terrace({ x, z, width, depth }: Area) {
  const boards = Array.from({ length: depth / BOARD }, (_, i) => z + i * BOARD);
  const glassPanes: { at: [number, number, number]; size: [number, number, number] }[] = [
    { at: [x + 0.03, 0.45, z + depth / 2], size: [0.03, 0.9, depth] },
    { at: [x + width / 2, 0.45, z + 0.03], size: [width, 0.9, 0.03] },
    { at: [x + width / 2, 0.45, z + depth - 0.03], size: [width, 0.9, 0.03] },
  ];

  return (
    <>
      {boards.map((boardZ, i) => (
        <Box
          key={boardZ}
          at={[x, -0.1, boardZ]}
          size={[width - 0.14, 0.08, BOARD - 0.02]}
          color={i % 2 ? "#8b6a55" : "#94725c"}
        />
      ))}
      {glassPanes.map(({ at, size }) => (
        <mesh key={at.join()} position={at}>
          <boxGeometry args={size} />
          <meshStandardMaterial color="#9fd0d6" transparent opacity={0.28} roughness={0.1} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}
