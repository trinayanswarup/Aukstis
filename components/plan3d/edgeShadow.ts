import { CanvasTexture } from "three";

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
