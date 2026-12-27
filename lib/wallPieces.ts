import type { Line, PlanLayout } from "./planLayouts";

export type WallPiece = {
  kind: "wall" | "window" | "door";
  x: number;
  z: number;
  length: number;
  // Which way the piece runs from x, z.
  along: "x" | "z";
  outside: boolean;
};

// All positions in the layouts are multiples of a quarter metre.
const STEP = 0.25;

// Works out the walls of an apartment. It walks along the edges of every room in
// small steps and joins equal steps into longer pieces.
export function wallPieces(layout: PlanLayout): WallPiece[] {
  const pieces: WallPiece[] = [];
  const done = new Set<string>();

  function addEdge(x: number, z: number, length: number, along: "x" | "z") {
    const outside =
      along === "x" ? z === 0 || z === layout.depth : x === 0 || x === layout.width;
    let current = null as WallPiece | null;

    for (let i = 0; i < length / STEP; i++) {
      const stepX = along === "x" ? x + i * STEP : x;
      const stepZ = along === "z" ? z + i * STEP : z;
      const middleX = along === "x" ? stepX + STEP / 2 : stepX;
      const middleZ = along === "z" ? stepZ + STEP / 2 : stepZ;

      // Two rooms share an edge, but it is only one wall.
      const key = `${middleX},${middleZ}`;
      if (done.has(key)) {
        current = null;
        continue;
      }
      done.add(key);

      let kind: WallPiece["kind"] = "wall";
      if (isOnAny(layout.windows, middleX, middleZ)) kind = "window";
      if (isOnAny(layout.doors, middleX, middleZ)) kind = "door";

      if (current?.kind === kind) {
        current.length += STEP;
      } else {
        current = { kind, x: stepX, z: stepZ, length: STEP, along, outside };
        pieces.push(current);
      }
    }
  }

  for (const { x, z, width, depth } of layout.rooms) {
    addEdge(x, z, width, "x");
    addEdge(x, z + depth, width, "x");
    addEdge(x, z, depth, "z");
    addEdge(x + width, z, depth, "z");
  }
  return pieces;
}

function isOnAny(lines: Line[], x: number, z: number) {
  return lines.some(([x1, z1, x2, z2]) => x >= x1 && x <= x2 && z >= z1 && z <= z2);
}
