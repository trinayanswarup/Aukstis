import { CanvasTexture, SRGBColorSpace } from "three";

// The paintings, drawn in code. Each one is made once and then used again.
const made = new Map<string, CanvasTexture>();

function makeOnce(name: string, width: number, height: number, draw: (pen: CanvasRenderingContext2D) => void) {
  const existing = made.get(name);
  if (existing) return existing;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  made.set(name, texture);
  return texture;
}

export type Art = "hills" | "shapes" | "river";

// Three simple paintings in the colours of the site.
export function painting(art: Art) {
  return makeOnce(art, 640, 440, (pen) => {
    pen.fillStyle = "#f3efe6";
    pen.fillRect(0, 0, 640, 440);
    // A white edge around the painting, like a real print.
    pen.beginPath();
    pen.rect(50, 50, 540, 340);
    pen.clip();
    if (art === "hills") drawHills(pen);
    if (art === "shapes") drawShapes(pen);
    if (art === "river") drawRiver(pen);
  });
}

function drawHills(pen: CanvasRenderingContext2D) {
  pen.fillStyle = "#efc79a";
  pen.fillRect(0, 0, 640, 440);
  circle(pen, 430, 170, 48, "#f0936b");
  const hills = [
    { top: 235, color: "#b98f7c", swing: 30, shift: 0 },
    { top: 285, color: "#6f8a7d", swing: 26, shift: 2 },
    { top: 335, color: "#2f4a42", swing: 20, shift: 4 },
  ];
  for (const { top, color, swing, shift } of hills) {
    pen.fillStyle = color;
    pen.beginPath();
    pen.moveTo(0, 440);
    for (let x = 0; x <= 640; x += 10) pen.lineTo(x, top + Math.sin(x / 95 + shift) * swing);
    pen.lineTo(640, 440);
    pen.fill();
  }
}

function drawShapes(pen: CanvasRenderingContext2D) {
  pen.fillStyle = "#e4d8c4";
  pen.fillRect(0, 0, 640, 440);
  circle(pen, 250, 215, 105, "#c9713f");
  circle(pen, 395, 250, 80, "#2f4a42");
  circle(pen, 420, 140, 38, "#f2b552");
  pen.fillStyle = "#8fa094";
  pen.fillRect(120, 300, 400, 34);
}

function drawRiver(pen: CanvasRenderingContext2D) {
  pen.fillStyle = "#31504a";
  pen.fillRect(0, 0, 640, 440);
  pen.lineCap = "round";
  ["#f3efe6", "#a9bdb2", "#f2b552"].forEach((color, i) => {
    pen.strokeStyle = color;
    pen.lineWidth = 26 - i * 7;
    pen.beginPath();
    pen.moveTo(20, 130 + i * 62);
    pen.bezierCurveTo(230, 20 + i * 62, 340, 330 + i * 40, 630, 150 + i * 62);
    pen.stroke();
  });
}

function circle(pen: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  pen.fillStyle = color;
  pen.beginPath();
  pen.arc(x, y, radius, 0, Math.PI * 2);
  pen.fill();
}
