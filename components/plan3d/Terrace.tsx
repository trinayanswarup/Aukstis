import type { Area } from "@/lib/planLayouts";
import Box from "./Box";
import Glass from "./Glass";

const BOARD = 0.25;

// The terrace on the left side: wooden boards and a glass railing.
export default function Terrace({ x, z, width, depth }: Area) {
  const boards = Array.from({ length: depth / BOARD }, (_, i) => z + i * BOARD);
  const glassPanes: { at: [number, number, number]; size: [number, number, number] }[] = [
    { at: [x, 0, z], size: [0.03, 0.9, depth] },
    { at: [x, 0, z], size: [width, 0.9, 0.03] },
    { at: [x, 0, z + depth - 0.03], size: [width, 0.9, 0.03] },
  ];

  return (
    <>
      {boards.map((boardZ, i) => (
        <Box
          key={boardZ}
          at={[x, -0.1, boardZ]}
          size={[width - 0.14, 0.08, BOARD - 0.02]}
          color={i % 2 ? "#8b6a55" : "#94725c"}
          material="wood"
        />
      ))}
      {glassPanes.map(({ at, size }) => (
        <Glass key={size.join() + at.join()} at={at} size={size} />
      ))}
    </>
  );
}
