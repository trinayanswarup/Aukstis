// The layout of each floor plan, in metres. The 3D model is built from this.
//
// x goes to the right and z goes down the plan. Every apartment starts at 0, 0,
// and the terrace is to the left of it. Walls are not listed: they follow from
// the edges of the rooms. See lib/wallPieces.ts.

export type Area = { x: number; z: number; width: number; depth: number };

export type Room = Area & {
  name: string;
  floor: "wood" | "tile";
  // Which image to open. It must be a name from roomImages in lib/images.ts.
  // Rooms without an image can't be clicked.
  image?: string;
  // Where you stand when you step into the room, and the spot you look at.
  view?: Line;
};

// A line along a wall: from x, z to x, z.
export type Line = [number, number, number, number];

export type Furniture =
  | ({ kind: "rug"; color: string } & Area)
  | ({ kind: "counter"; wallCabinets?: boolean } & Area)
  | ({ kind: "closet" | "vanity" | "bath" | "shower" | "table" } & Area)
  // A picture on a wall. x, z is its middle, on the surface of the wall, and
  // "along" says which way the wall runs.
  | { kind: "painting"; x: number; z: number; width: number; along: "x" | "z"; art: "hills" | "shapes" | "river" }
  | { kind: "bed"; x: number; z: number; width: number; pillows: "back" | "front"; color: string }
  | { kind: "chair"; x: number; z: number; faces?: "left" | "right" }
  | { kind: "sofa" | "coffeeTable" | "toilet" | "plant"; x: number; z: number };

export type PlanLayout = {
  width: number;
  depth: number;
  terrace: Area;
  rooms: Room[];
  doors: Line[];
  windows: Line[];
  furniture: Furniture[];
};

// The number is how many bedrooms the plan has.
export const planLayouts: Record<number, PlanLayout> = {
  1: {
    width: 11,
    depth: 8,
    terrace: { x: -2, z: 0, width: 2, depth: 5 },
    rooms: [
      { name: "Living room", x: 0, z: 0, width: 6.5, depth: 5, floor: "wood", image: "Living room", view: [6, 4.6, 1.2, 0.8] },
      { name: "Kitchen", x: 0, z: 5, width: 6.5, depth: 3, floor: "tile", image: "Kitchen", view: [4.6, 3.6, 2.2, 7.4] },
      { name: "Bedroom", x: 6.5, z: 0, width: 4.5, depth: 4, floor: "wood", image: "Bedroom", view: [7, 3.6, 9.6, 0.9] },
      { name: "Hall", x: 6.5, z: 4, width: 4.5, depth: 1, floor: "wood" },
      { name: "Entry", x: 6.5, z: 5, width: 2, depth: 3, floor: "wood" },
      { name: "Bathroom", x: 8.5, z: 5, width: 2.5, depth: 3, floor: "tile", image: "Bathroom", view: [9.45, 5.1, 9.9, 7.9] },
    ],
    doors: [
      [0, 5, 6.5, 5],
      [6.5, 4, 6.5, 5],
      [7.25, 4, 8.25, 4],
      [6.5, 5, 8.5, 5],
      [9.25, 5, 10.25, 5],
      [7, 8, 8, 8],
    ],
    windows: [
      [0.5, 0, 6, 0],
      [7.25, 0, 10.25, 0],
      [0, 0.5, 0, 4.5],
      [0, 5.5, 0, 7.5],
    ],
    furniture: [
      { kind: "rug", x: 1.6, z: 1.2, width: 3.6, depth: 2.8, color: "#d9cbb5" },
      { kind: "sofa", x: 2, z: 0.5 },
      { kind: "coffeeTable", x: 3.3, z: 2.4 },
      { kind: "chair", x: 4.9, z: 2.6 },
      { kind: "chair", x: 1.75, z: 3.1, faces: "right" },
      { kind: "plant", x: 5.9, z: 0.6 },
      { kind: "counter", x: 0.16, z: 7.2, width: 4.9, depth: 0.6, wallCabinets: true },
      { kind: "counter", x: 1.4, z: 5.6, width: 2.2, depth: 0.7 },
      { kind: "table", x: 4.8, z: 5.2, width: 0.9, depth: 1.6 },
      { kind: "bed", x: 8.3, z: 0.3, width: 1.7, pillows: "back", color: "#4f6f66" },
      { kind: "closet", x: 6.58, z: 0.3, width: 0.6, depth: 2.3 },
      { kind: "bath", x: 10, z: 5.4, width: 0.8, depth: 1.8 },
      { kind: "toilet", x: 8.8, z: 7.2 },
      { kind: "vanity", x: 8.58, z: 5.7, width: 0.4, depth: 1.1 },
      { kind: "closet", x: 6.58, z: 5.6, width: 0.4, depth: 2 },
      { kind: "painting", x: 6.43, z: 2.4, width: 1.2, along: "z", art: "hills" },
      { kind: "painting", x: 10.86, z: 2.4, width: 1, along: "z", art: "river" },
    ],
  },
  2: {
    width: 13,
    depth: 9,
    terrace: { x: -2, z: 0, width: 2, depth: 5 },
    rooms: [
      { name: "Living room", x: 0, z: 0, width: 7, depth: 5, floor: "wood", image: "Living room", view: [6.6, 4.6, 1.4, 0.8] },
      { name: "Kitchen", x: 0, z: 5, width: 5, depth: 4, floor: "tile", image: "Kitchen", view: [4.6, 5.3, 1, 8.2] },
      { name: "Bedroom 1", x: 7, z: 0, width: 6, depth: 5, floor: "wood", image: "Bedroom", view: [7.5, 4.5, 11.2, 0.8] },
      { name: "Hall", x: 5, z: 5, width: 8, depth: 1, floor: "wood" },
      { name: "Bathroom", x: 5, z: 6, width: 3, depth: 3, floor: "tile", image: "Bathroom", view: [6.8, 6.1, 5.8, 8.8] },
      { name: "Bedroom 2", x: 8, z: 6, width: 5, depth: 3, floor: "wood", image: "Bedroom", view: [12.6, 6.4, 9.4, 8.6] },
    ],
    doors: [
      [0.5, 5, 6.5, 5],
      [7.5, 5, 8.5, 5],
      [5, 5, 5, 6],
      [6, 6, 7, 6],
      [11.5, 6, 12.5, 6],
      [13, 5, 13, 6],
    ],
    windows: [
      [0.5, 0, 6.5, 0],
      [8, 0, 12.5, 0],
      [0, 0.5, 0, 4.5],
      [0, 5.5, 0, 8.5],
      [9, 9, 12, 9],
    ],
    furniture: [
      { kind: "rug", x: 1.4, z: 1.1, width: 4, depth: 3, color: "#d9cbb5" },
      { kind: "sofa", x: 1.9, z: 0.5 },
      { kind: "coffeeTable", x: 3.3, z: 2.4 },
      { kind: "chair", x: 5.1, z: 2.6 },
      { kind: "chair", x: 1.5, z: 3.3, faces: "right" },
      { kind: "plant", x: 6.4, z: 0.6 },
      { kind: "counter", x: 0.16, z: 8.2, width: 4.3, depth: 0.6, wallCabinets: true },
      { kind: "counter", x: 0.16, z: 6, width: 0.7, depth: 1.8 },
      { kind: "table", x: 2.7, z: 5.6, width: 1, depth: 2.3 },
      { kind: "rug", x: 8.6, z: 0.8, width: 3.8, depth: 2.8, color: "#b9c4ba" },
      { kind: "bed", x: 9.6, z: 0.3, width: 1.8, pillows: "back", color: "#4f6f66" },
      { kind: "closet", x: 7.08, z: 0.4, width: 0.6, depth: 3.2 },
      { kind: "chair", x: 11.9, z: 3.8 },
      { kind: "bath", x: 5.08, z: 8, width: 1.8, depth: 0.8 },
      { kind: "toilet", x: 7.4, z: 6.3 },
      { kind: "vanity", x: 5.08, z: 6.4, width: 0.5, depth: 1.2 },
      { kind: "bed", x: 9.6, z: 6.8, width: 1.6, pillows: "front", color: "#c98f6a" },
      { kind: "closet", x: 8.08, z: 6.4, width: 0.6, depth: 2.2 },
      { kind: "painting", x: 6.93, z: 2.6, width: 1.2, along: "z", art: "river" },
      { kind: "painting", x: 12.86, z: 2.2, width: 1.2, along: "z", art: "hills" },
      { kind: "painting", x: 12.86, z: 7.6, width: 1, along: "z", art: "shapes" },
    ],
  },
  3: {
    width: 14,
    depth: 10,
    terrace: { x: -2, z: 0, width: 2, depth: 5.5 },
    rooms: [
      { name: "Living room", x: 0, z: 0, width: 7, depth: 5.5, floor: "wood", image: "Living room", view: [6.6, 5.1, 1.4, 0.8] },
      { name: "Kitchen", x: 0, z: 5.5, width: 5, depth: 4.5, floor: "tile", image: "Kitchen", view: [4.6, 5.8, 1, 9.2] },
      { name: "Bedroom 1", x: 7, z: 0, width: 3.5, depth: 5.5, floor: "wood", image: "Bedroom", view: [10.1, 5.1, 8.2, 0.6] },
      { name: "Bedroom 2", x: 10.5, z: 0, width: 3.5, depth: 5.5, floor: "wood", image: "Bedroom", view: [11.7, 5.2, 13.2, 0.8] },
      { name: "Hall", x: 5, z: 5.5, width: 9, depth: 1, floor: "wood" },
      { name: "Bathroom", x: 5, z: 6.5, width: 2.5, depth: 3.5, floor: "tile", image: "Bathroom", view: [6.6, 6.6, 5.9, 9.9] },
      { name: "Bedroom 3", x: 7.5, z: 6.5, width: 4, depth: 3.5, floor: "wood", image: "Bedroom", view: [11.2, 6.8, 8.8, 9.6] },
      { name: "Shower", x: 11.5, z: 6.5, width: 2.5, depth: 3.5, floor: "tile", image: "Bathroom", view: [13.7, 6.9, 12, 9.2] },
    ],
    doors: [
      [0.5, 5.5, 6.5, 5.5],
      [7.5, 5.5, 8.5, 5.5],
      [12.5, 5.5, 13.5, 5.5],
      [5, 5.5, 5, 6.5],
      [5.75, 6.5, 6.75, 6.5],
      [8, 6.5, 9, 6.5],
      [12.25, 6.5, 13.25, 6.5],
      [14, 5.5, 14, 6.5],
    ],
    windows: [
      [0.5, 0, 6.5, 0],
      [7.5, 0, 10, 0],
      [11, 0, 13.5, 0],
      [0, 0.5, 0, 5],
      [0, 6, 0, 9.5],
      [8.5, 10, 11, 10],
      [14, 1, 14, 4.5],
    ],
    furniture: [
      { kind: "rug", x: 1.4, z: 1.3, width: 4, depth: 3.2, color: "#d9cbb5" },
      { kind: "sofa", x: 1.9, z: 0.5 },
      { kind: "coffeeTable", x: 3.3, z: 2.6 },
      { kind: "chair", x: 5.1, z: 2.8 },
      { kind: "chair", x: 1.75, z: 3.4, faces: "right" },
      { kind: "plant", x: 6.4, z: 0.6 },
      { kind: "counter", x: 0.16, z: 9.2, width: 4.3, depth: 0.6, wallCabinets: true },
      { kind: "counter", x: 0.16, z: 6.6, width: 0.7, depth: 2 },
      { kind: "table", x: 2.7, z: 6.2, width: 1, depth: 2.3 },
      { kind: "bed", x: 7.95, z: 0.3, width: 1.7, pillows: "back", color: "#4f6f66" },
      { kind: "closet", x: 7.08, z: 3.4, width: 0.6, depth: 1.6 },
      { kind: "bed", x: 11.4, z: 0.3, width: 1.7, pillows: "back", color: "#c98f6a" },
      { kind: "closet", x: 10.58, z: 3.4, width: 0.6, depth: 1.6 },
      { kind: "bath", x: 5.08, z: 9, width: 1.8, depth: 0.8 },
      { kind: "toilet", x: 6.8, z: 7 },
      { kind: "vanity", x: 5.08, z: 7.1, width: 0.5, depth: 1.3 },
      { kind: "bed", x: 8.9, z: 7.8, width: 1.6, pillows: "front", color: "#7f97a0" },
      { kind: "shower", x: 11.58, z: 8.9, width: 1.2, depth: 0.95 },
      { kind: "toilet", x: 13.3, z: 9.1 },
      { kind: "vanity", x: 11.58, z: 7.1, width: 0.4, depth: 1.2 },
      { kind: "painting", x: 6.93, z: 2.8, width: 1.2, along: "z", art: "shapes" },
      { kind: "painting", x: 7.07, z: 1.9, width: 1, along: "z", art: "hills" },
      { kind: "painting", x: 10.57, z: 1.9, width: 1, along: "z", art: "river" },
      { kind: "painting", x: 7.57, z: 8.3, width: 1.1, along: "z", art: "shapes" },
    ],
  },
  4: {
    width: 16,
    depth: 10.5,
    terrace: { x: -2, z: 0, width: 2, depth: 6 },
    rooms: [
      { name: "Living room", x: 0, z: 0, width: 7, depth: 6, floor: "wood", image: "Living room", view: [6.6, 5.6, 1.4, 0.8] },
      { name: "Kitchen", x: 0, z: 6, width: 5, depth: 4.5, floor: "tile", image: "Kitchen", view: [4.6, 6.3, 1, 9.7] },
      { name: "Bedroom 1", x: 7, z: 0, width: 4.5, depth: 6, floor: "wood", image: "Bedroom", view: [11.1, 5.6, 8.6, 0.6] },
      { name: "Bedroom 2", x: 11.5, z: 0, width: 4.5, depth: 6, floor: "wood", image: "Bedroom", view: [12.7, 5.65, 14.8, 0.8] },
      { name: "Hall", x: 5, z: 6, width: 11, depth: 1, floor: "wood" },
      { name: "Bathroom", x: 5, z: 7, width: 2.5, depth: 3.5, floor: "tile", image: "Bathroom", view: [6.6, 7.1, 5.9, 10.3] },
      { name: "Bedroom 3", x: 7.5, z: 7, width: 3.25, depth: 3.5, floor: "wood", image: "Bedroom", view: [10.4, 7.3, 8.6, 10] },
      { name: "Bedroom 4", x: 10.75, z: 7, width: 3.25, depth: 3.5, floor: "wood", image: "Bedroom", view: [13.7, 7.3, 11.8, 10] },
      { name: "Shower", x: 14, z: 7, width: 2, depth: 3.5, floor: "tile", image: "Bathroom", view: [15.7, 7.3, 14.5, 9.8] },
    ],
    doors: [
      [0.5, 6, 6.5, 6],
      [7.5, 6, 8.5, 6],
      [14.5, 6, 15.5, 6],
      [5, 6, 5, 7],
      [5.75, 7, 6.75, 7],
      [7.75, 7, 8.5, 7],
      [11, 7, 11.75, 7],
      [14.5, 7, 15.5, 7],
      [16, 6, 16, 7],
    ],
    windows: [
      [0.5, 0, 6.5, 0],
      [7.5, 0, 11, 0],
      [12, 0, 15.5, 0],
      [0, 0.5, 0, 5.5],
      [0, 6.5, 0, 10],
      [8, 10.5, 10.25, 10.5],
      [11.25, 10.5, 13.5, 10.5],
      [16, 1, 16, 5],
    ],
    furniture: [
      { kind: "rug", x: 1.4, z: 1.3, width: 4, depth: 3.5, color: "#d9cbb5" },
      { kind: "sofa", x: 1.9, z: 0.5 },
      { kind: "coffeeTable", x: 3.3, z: 2.7 },
      { kind: "chair", x: 5.1, z: 3 },
      { kind: "chair", x: 1.75, z: 3.5, faces: "right" },
      { kind: "plant", x: 6.4, z: 0.6 },
      { kind: "counter", x: 0.16, z: 9.7, width: 4.3, depth: 0.6, wallCabinets: true },
      { kind: "counter", x: 0.16, z: 7.1, width: 0.7, depth: 2 },
      { kind: "table", x: 2.7, z: 6.8, width: 1, depth: 2.3 },
      { kind: "bed", x: 8.5, z: 0.3, width: 1.8, pillows: "back", color: "#4f6f66" },
      { kind: "closet", x: 7.08, z: 3.6, width: 0.6, depth: 1.9 },
      { kind: "bed", x: 12.9, z: 0.3, width: 1.8, pillows: "back", color: "#c98f6a" },
      { kind: "closet", x: 11.58, z: 3.6, width: 0.6, depth: 1.9 },
      { kind: "bath", x: 5.08, z: 9.5, width: 1.8, depth: 0.8 },
      { kind: "toilet", x: 6.8, z: 7.5 },
      { kind: "vanity", x: 5.08, z: 7.6, width: 0.5, depth: 1.3 },
      { kind: "bed", x: 8.7, z: 8.3, width: 1.3, pillows: "front", color: "#7f97a0" },
      { kind: "bed", x: 11.9, z: 8.3, width: 1.3, pillows: "front", color: "#4f6f66" },
      { kind: "shower", x: 14.08, z: 9.4, width: 1, depth: 0.95 },
      { kind: "toilet", x: 15.4, z: 9.6 },
      { kind: "vanity", x: 14.08, z: 7.6, width: 0.4, depth: 1.2 },
      { kind: "painting", x: 6.93, z: 3, width: 1.2, along: "z", art: "hills" },
      { kind: "painting", x: 7.07, z: 2, width: 1.1, along: "z", art: "river" },
      { kind: "painting", x: 11.57, z: 2, width: 1.1, along: "z", art: "shapes" },
      { kind: "painting", x: 7.57, z: 8.8, width: 1.1, along: "z", art: "hills" },
      { kind: "painting", x: 10.82, z: 8.8, width: 1.1, along: "z", art: "river" },
    ],
  },
};
