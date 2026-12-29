import type { WallPiece } from "@/lib/wallPieces";
import Box from "./Box";
import Glass from "./Glass";
import { CUT, WINDOW_SILL } from "./heights";
import { wallPart, wallThickness } from "./wallPart";

const WALL = "#f1e4cf";
const FRAME = "#4a3a2f";
const SKIRTING = "#fbf4e8";
const FRONT_DOOR = "#5c4030";

type Props = { piece: WallPiece };

// One straight piece of wall, a window or a door, up to the height of the cut.
export default function Wall({ piece }: Props) {
  const thick = wallThickness(piece);

  if (piece.kind === "door") {
    // Doors between rooms stand open. Only the front door is drawn.
    return piece.outside ? <Box {...wallPart(piece, 0, CUT, 0.08)} color={FRONT_DOOR} material="wood" /> : null;
  }
  if (piece.kind === "window") {
    return (
      <>
        <Box {...wallPart(piece, 0, WINDOW_SILL, thick)} color={WALL} />
        <Box {...wallPart(piece, 0, 0.09, thick + 0.03)} color={SKIRTING} />
        <Box {...wallPart(piece, WINDOW_SILL, WINDOW_SILL + 0.04, thick + 0.08)} color={SKIRTING} />
        <WindowBars piece={piece} from={WINDOW_SILL} to={CUT} />
        <Glass {...wallPart(piece, WINDOW_SILL, CUT, 0.03)} />
      </>
    );
  }
  return (
    <>
      {/* A little longer on both ends, so that corners are closed. */}
      <Box {...wallPart(piece, 0, CUT, thick, thick / 2)} color={WALL} />
      <Box {...wallPart(piece, 0, 0.09, thick + 0.03, thick / 2 + 0.015)} color={SKIRTING} />
    </>
  );
}

// The upright bars of a window, about one every 1.5 metres.
function WindowBars({ piece, from, to }: { piece: WallPiece; from: number; to: number }) {
  const count = Math.max(1, Math.round(piece.length / 1.5));
  const spacing = (piece.length - 0.06) / count;

  return Array.from({ length: count + 1 }, (_, i) => {
    const bar = { ...piece, length: 0.06 };
    bar[piece.along] += i * spacing;
    return <Box key={i} {...wallPart(bar, from, to, 0.1)} color={FRAME} />;
  });
}
