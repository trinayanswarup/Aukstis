import type { WallPiece } from "@/lib/wallPieces";
import Box from "./Box";

// The walls are cut off below the ceiling so you can look into the rooms.
const HEIGHT = 1.4;
const WINDOW_SILL = 0.45;
const WALL = "#f1e4cf";
const FRAME = "#4a3a2f";

// One straight piece of wall, or a window.
export default function Wall({ piece }: { piece: WallPiece }) {
  const thickness = piece.outside ? 0.28 : 0.14;

  // A box along the wall, from one height to another.
  function part(from: number, to: number, thick: number, extra = 0) {
    const long = piece.length + extra * 2;
    const at: [number, number, number] =
      piece.along === "x"
        ? [piece.x - extra, from, piece.z - thick / 2]
        : [piece.x - thick / 2, from, piece.z - extra];
    const size: [number, number, number] =
      piece.along === "x" ? [long, to - from, thick] : [thick, to - from, long];
    return { at, size };
  }

  if (piece.kind === "wall") {
    // A little longer on both ends, so that corners are closed.
    return <Box {...part(0, HEIGHT, thickness, thickness / 2)} color={WALL} />;
  }

  const glass = part(WINDOW_SILL, HEIGHT - 0.05, 0.03);
  return (
    <>
      <Box {...part(0, WINDOW_SILL, thickness)} color={WALL} />
      <Box {...part(HEIGHT - 0.05, HEIGHT, 0.1)} color={FRAME} />
      <mesh position={glass.at.map((start, i) => start + glass.size[i] / 2) as [number, number, number]}>
        <boxGeometry args={glass.size} />
        <meshStandardMaterial color="#9fd0d6" transparent opacity={0.3} roughness={0.1} depthWrite={false} />
      </mesh>
    </>
  );
}
