import { BoxGeometry, Color, CylinderGeometry, Float32BufferAttribute, type BufferGeometry } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Furniture, PlanLayout } from "@/lib/planLayouts";
import { wallPieces, type WallPiece } from "@/lib/wallPieces";
import { wallPart, wallThickness } from "../plan3d/wallPart";

// The shape of an apartment at its real height, made of plain boxes. You never see
// the boxes themselves: PictureHouse wraps the realistic pictures around them.

const CEILING = 2.6;
const DOOR = 2.1;
const SILL = 0.45;
const WINDOW_TOP = 2.3;

// Only for the few places that are in none of the pictures.
const WALL = "#ece6da";
const WOOD_FLOOR = "#b99c7c";
const STONE_FLOOR = "#cfc8bc";
const WOOD = "#5f4535";
const CLOTH = "#ddd5c8";
const LAMP = "#b0623c";

type Triple = [number, number, number];
// Where the lowest corner is, the size, and the colour.
type Block = [at: Triple, size: Triple, color: string];

export function houseShape(layout: PlanLayout): BufferGeometry {
  const floors = layout.rooms.map(({ x, z, width, depth, floor }): Block => [
    [x, -0.1, z],
    [width, 0.1, depth],
    floor === "wood" ? WOOD_FLOOR : STONE_FLOOR,
  ]);
  const ceiling: Block = [[0, CEILING, 0], [layout.width, 0.1, layout.depth], WALL];
  const blocks = [
    ...floors,
    ceiling,
    ...wallPieces(layout).flatMap((piece) => [...wallBlocks(piece), ...curtainBlocks(layout, piece)]),
    ...layout.furniture.flatMap(furnitureBlocks),
  ];

  const parts = blocks.map(([at, size, color]) => {
    const box = new BoxGeometry(...size);
    box.translate(at[0] + size[0] / 2, at[1] + size[1] / 2, at[2] + size[2] / 2);
    return paint(box, color);
  });
  // The lamp above each table is the only thing that isn't a box.
  for (const item of layout.furniture) {
    if (item.kind !== "table") continue;
    const shade = new CylinderGeometry(0.07, 0.27, 0.22, 24);
    const cord = new CylinderGeometry(0.012, 0.012, CEILING - 1.95, 6);
    shade.translate(item.x + item.width / 2, 1.85, item.z + item.depth / 2);
    cord.translate(item.x + item.width / 2, (CEILING + 1.95) / 2, item.z + item.depth / 2);
    parts.push(paint(shade, LAMP), paint(cord, WOOD));
  }

  const house = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return house;
}

function paint(shape: BufferGeometry, color: string) {
  const { r, g, b } = new Color(color);
  const count = shape.attributes.position.count;
  const colors = Array.from({ length: count }, () => [r, g, b]).flat();
  shape.setAttribute("color", new Float32BufferAttribute(colors, 3));
  return shape;
}

function wallBlocks(piece: WallPiece): Block[] {
  const thick = wallThickness(piece);
  const part = (from: number, to: number, color = WALL, width = thick, extra = 0): Block => {
    const { at, size } = wallPart(piece, from, to, width, extra);
    return [at, size, color];
  };

  if (piece.kind === "wall") return [part(0, CEILING, WALL, thick, thick / 2)];
  if (piece.kind === "door") {
    if (piece.outside) return [part(0, DOOR, WOOD, 0.08), part(DOOR, CEILING)];
    // Wide openings between rooms go all the way up.
    return piece.length > 1.5 ? [] : [part(DOOR, CEILING)];
  }
  // A window, with an upright bar about every 1.5 metres.
  const count = Math.max(1, Math.round(piece.length / 1.5));
  const bars = Array.from({ length: count + 1 }, (_, i): Block => {
    const bar = { ...piece, length: 0.06 };
    bar[piece.along] += (i * (piece.length - 0.06)) / count;
    const { at, size } = wallPart(bar, SILL, WINDOW_TOP, 0.1);
    return [at, size, WOOD];
  });
  return [part(0, SILL), part(WINDOW_TOP, CEILING), ...bars];
}

// An open curtain on each side of a window. Kitchens and bathrooms have none.
function curtainBlocks(layout: PlanLayout, piece: WallPiece): Block[] {
  if (piece.kind !== "window") return [];
  const { x, z, along, length } = piece;
  const room = layout.rooms.find((room) =>
    along === "x"
      ? x >= room.x && x < room.x + room.width && (z === room.z || z === room.z + room.depth)
      : z >= room.z && z < room.z + room.depth && (x === room.x || x === room.x + room.width),
  );
  if (room?.floor !== "wood") return [];

  const inside = (along === "x" ? z : x) === 0 ? 1 : -1;
  const offset = inside * (wallThickness(piece) / 2 + 0.09) - 0.035;
  return [-0.175, length - 0.375].map((start): Block =>
    along === "x"
      ? [[x + start, 0.03, z + offset], [0.55, 2.42, 0.07], CLOTH]
      : [[x + offset, 0.03, z + start], [0.07, 2.42, 0.55], CLOTH],
  );
}

function furnitureBlocks(item: Furniture): Block[] {
  const { x, z } = item;
  switch (item.kind) {
    case "counter": {
      const base: Block = [[x, 0, z], [item.width, 0.91, item.depth], WOOD];
      if (!item.wallCabinets) return [base];
      return [base, [[x, 1.5, z + item.depth - 0.3], [item.width, 0.75, 0.35], WALL]];
    }
    case "vanity":
      return [[[x, 0, z], [item.width, 0.91, item.depth], WOOD]];
    case "closet":
      return [[[x, 0, z], [item.width, 2.25, item.depth], WOOD]];
    case "bath":
      return [[[x, 0, z], [item.width, 0.55, item.depth], WALL]];
    case "shower":
      return [[[x, 0, z], [item.width, 0.08, item.depth], WALL]];
    case "toilet":
      return [[[x, 0, z], [0.42, 0.45, 0.6], WALL]];
    case "plant":
      return [[[x - 0.2, 0, z - 0.2], [0.4, 1.1, 0.4], WALL]];
    case "coffeeTable":
      return [
        [[x, 0.3, z], [0.9, 0.06, 0.6], WOOD],
        [[x + 0.15, 0, z + 0.12], [0.6, 0.3, 0.36], WOOD],
      ];
    case "sofa":
      return [
        [[x, 0, z], [2.6, 0.78, 0.35], CLOTH],
        [[x, 0, z + 0.3], [2.6, 0.42, 0.75], CLOTH],
        [[x, 0, z + 0.95], [0.9, 0.42, 0.95], CLOTH],
      ];
    case "chair":
      return [
        [[x, 0, z], [0.75, 0.42, 0.75], CLOTH],
        [[item.faces === "right" ? x : x + 0.57, 0, z], [0.18, 0.76, 0.75], CLOTH],
      ];
    case "bed": {
      const headZ = item.pillows === "back" ? z - 0.08 : z + 2;
      const tableZ = item.pillows === "back" ? z + 0.05 : z + 1.5;
      return [
        [[x, 0, z], [item.width, 0.5, 2], CLOTH],
        [[x - 0.05, 0, headZ], [item.width + 0.1, 0.9, 0.08], WOOD],
        [[x - 0.5, 0, tableZ], [0.4, 0.42, 0.4], WOOD],
        [[x + item.width + 0.1, 0, tableZ], [0.4, 0.42, 0.4], WOOD],
      ];
    }
    case "table": {
      const chairs = Array.from({ length: Math.floor(item.depth / 0.75) }, (_, i) => z + 0.15 + i * 0.75);
      return [
        [[x, 0.68, z], [item.width, 0.05, item.depth], WOOD],
        [[x + item.width / 2 - 0.1, 0, z + 0.3], [0.2, 0.68, item.depth - 0.6], WOOD],
        ...chairs.flatMap((chairZ): Block[] => [
          [[x - 0.42, 0, chairZ], [0.42, 0.45, 0.45], WOOD],
          [[x - 0.42, 0, chairZ], [0.06, 0.85, 0.45], WOOD],
          [[x + item.width, 0, chairZ], [0.42, 0.45, 0.45], WOOD],
          [[x + item.width + 0.36, 0, chairZ], [0.06, 0.85, 0.45], WOOD],
        ]),
      ];
    }
    default:
      return []; // A rug is flat.
  }
}
