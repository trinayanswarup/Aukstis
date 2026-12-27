import { useEffect, useMemo } from "react";
import type { PlanLayout, Room } from "@/lib/planLayouts";
import { wallPieces, type WallPiece } from "@/lib/wallPieces";
import { sheetGeometry } from "./geometry";
import Surface from "./Surface";
import { INSIDE_WALL, wallThickness } from "./wallPart";

type Props = {
  layout: PlanLayout;
  room: Room;
  // Tiles are drawn in two parts: below and above the cut.
  from: number;
  to: number;
};

// Tiles on every wall of a bathroom, with gaps for the doors.
export default function BathroomTiles({ layout, room, from, to }: Props) {
  // With only this room in the layout, we get only the walls of this room.
  const walls = wallPieces({ ...layout, rooms: [room] }).filter((piece) => piece.kind === "wall");

  return walls.map((piece) => (
    <TiledWall key={`${piece.along},${piece.x},${piece.z}`} piece={piece} room={room} from={from} to={to} />
  ));
}

function TiledWall({ piece, room, from, to }: { piece: WallPiece; room: Room; from: number; to: number }) {
  const { x, z, along, length } = piece;
  const half = wallThickness(piece) / 2;
  // Slightly longer, to also cover the end of the wall next to a door. Not more than
  // the thickness of an inside wall, or the tiles would stick out in the next room.
  const width = length + INSIDE_WALL - 0.02;

  const sheet = useMemo(() => sheetGeometry(width, from, to), [width, from, to]);
  useEffect(() => () => sheet.dispose(), [sheet]);

  // The tiles lie on the side of the wall that faces the room, and look into it.
  const wallIsFirst = along === "x" ? z === room.z : x === room.x;
  const offset = (half + 0.006) * (wallIsFirst ? 1 : -1);
  const position: [number, number, number] =
    along === "x" ? [x + length / 2, 0, z + offset] : [x + offset, 0, z + length / 2];
  const turn = (along === "x" ? 0 : Math.PI / 2) + (wallIsFirst ? 0 : Math.PI);

  return (
    <mesh geometry={sheet} position={position} rotation-y={turn} receiveShadow>
      <Surface name="tiles" />
    </mesh>
  );
}
