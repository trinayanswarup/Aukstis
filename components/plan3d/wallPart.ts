import type { WallPiece } from "@/lib/wallPieces";

type Triple = [number, number, number];

export const INSIDE_WALL = 0.14;
const OUTSIDE_WALL = 0.28;

export function wallThickness(piece: WallPiece) {
  return piece.outside ? OUTSIDE_WALL : INSIDE_WALL;
}

// Where a box must go to run along a piece of wall, from one height to another.
// "extra" makes it a little longer on both ends.
export function wallPart(piece: WallPiece, from: number, to: number, thick: number, extra = 0) {
  const long = piece.length + extra * 2;
  const alongX = piece.along === "x";
  const at: Triple = alongX
    ? [piece.x - extra, from, piece.z - thick / 2]
    : [piece.x - thick / 2, from, piece.z - extra];
  const size: Triple = alongX ? [long, to - from, thick] : [thick, to - from, long];
  return { at, size };
}
