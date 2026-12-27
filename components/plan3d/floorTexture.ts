import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

// One picture covers this many metres of floor, and repeats after that.
const METRES = 2;
const PIXELS = 512;

// Draws wooden boards or tiles, so the project needs no extra image files.
export function floorTexture(kind: "wood" | "tile", width: number, depth: number) {
  const canvas = document.createElement("canvas");
  canvas.width = PIXELS;
  canvas.height = PIXELS;
  const pen = canvas.getContext("2d")!;

  if (kind === "wood") {
    const colors = ["#c89a6e", "#bf9063", "#cda176", "#c39568", "#b98a5e"];
    const board = PIXELS / 10;
    for (let row = 0; row < 10; row++) {
      // Each row has two boards, and the joints don't line up.
      const joint = (row * 197) % PIXELS;
      pen.fillStyle = colors[row % 5];
      pen.fillRect(0, row * board, PIXELS, board);
      pen.fillStyle = colors[(row + 2) % 5];
      pen.fillRect(joint, row * board, PIXELS / 2, board);
      pen.fillRect(joint - PIXELS, row * board, PIXELS / 2, board);
      pen.fillStyle = "#94694577";
      pen.fillRect(0, row * board, PIXELS, 2);
    }
  } else {
    const tile = PIXELS / 4;
    pen.fillStyle = "#a99f92";
    pen.fillRect(0, 0, PIXELS, PIXELS);
    for (let i = 0; i < 16; i++) {
      pen.fillStyle = i % 3 === 0 ? "#cfc5b7" : "#c8beb0";
      pen.fillRect((i % 4) * tile + 2, Math.floor(i / 4) * tile + 2, tile - 4, tile - 4);
    }
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(width / METRES, depth / METRES);
  texture.anisotropy = 8;
  return texture;
}

// Dark, soft edges that go on top of floors and ceilings. In a real room the
// corners are darker too, and without this the rooms look flat.
export function edgeShadowTexture(width: number, depth: number) {
  const perMetre = 64;
  const canvas = document.createElement("canvas");
  canvas.width = width * perMetre;
  canvas.height = depth * perMetre;
  const pen = canvas.getContext("2d")!;

  // A thick, blurred frame around the edge.
  pen.filter = `blur(${perMetre * 0.22}px)`;
  pen.strokeStyle = "rgba(40, 22, 8, 0.75)";
  pen.lineWidth = perMetre * 0.4;
  pen.strokeRect(0, 0, canvas.width, canvas.height);

  return new CanvasTexture(canvas);
}
