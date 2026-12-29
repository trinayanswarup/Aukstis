import { useEffect, useMemo } from "react";
import { DoubleSide } from "three";
import type { PlanLayout } from "@/lib/planLayouts";
import type { WallPiece } from "@/lib/wallPieces";
import { sheetGeometry } from "./geometry";
import { CUT } from "./heights";
import Surface from "./Surface";
import { wallThickness } from "./wallPart";

const WIDTH = 0.55;
const FOLDS = 5;
const FOLD_DEPTH = 0.035;

type Props = {
  layout: PlanLayout;
  // The window the curtains hang at.
  piece: WallPiece;
};

// An open curtain on each side of a window, on the inside of the wall.
export default function Curtains({ layout, piece }: Props) {
  const { x, z, along, length } = piece;

  // Kitchens have a counter below the window, so they get no curtains.
  const room = layout.rooms.find((room) =>
    along === "x"
      ? x >= room.x && x < room.x + room.width && (z === room.z || z === room.z + room.depth)
      : z >= room.z && z < room.z + room.depth && (x === room.x || x === room.x + room.width),
  );
  const hasCurtains = room?.floor === "wood";

  // Which way is inside: up or down the axis across the wall.
  const inside = (along === "x" ? z : x) === 0 ? 1 : -1;
  const offset = inside * (wallThickness(piece) / 2 + 0.09);

  const cloth = useMemo(() => curtainGeometry(0.03, CUT), []);
  useEffect(() => () => cloth.dispose(), [cloth]);

  if (!hasCurtains) return null;
  return (
    // Inside this group, x always runs along the wall.
    <group
      position={along === "x" ? [x, 0, z + offset] : [x + offset, 0, z]}
      rotation-y={along === "x" ? 0 : -Math.PI / 2}
    >
      {[0.1, length - 0.1].map((middle) => (
        <mesh key={middle} geometry={cloth} position-x={middle} castShadow receiveShadow>
          <Surface name="linen" color="#a3b3a7" side={DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

// A sheet with soft, even folds.
function curtainGeometry(from: number, to: number) {
  const sheet = sheetGeometry(WIDTH, from, to, FOLDS * 10);
  const points = sheet.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const turn = (points.getX(i) / WIDTH) * FOLDS * Math.PI * 2;
    points.setZ(i, Math.sin(turn) * FOLD_DEPTH);
  }
  sheet.computeVertexNormals();
  return sheet;
}
