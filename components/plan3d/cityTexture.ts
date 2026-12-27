import { CanvasTexture, SRGBColorSpace } from "three";

export const CITY_RADIUS = 60;
export const CITY_HEIGHT = 96;

const WIDTH = 4096;
const HEIGHT = 1024;

// Rows of houses from far to near. All sizes are in metres. The nearer a row is,
// the lower it appears from a high floor.
const ROWS = [
  { distance: 1400, low: 30, high: 90, wide: 40, color: "#8d7f8c", chance: 0.35 },
  { distance: 800, low: 12, high: 34, wide: 30, color: "#77697a", chance: 0.8 },
  { distance: 420, low: 10, high: 22, wide: 22, color: "#5e5265", chance: 0.9 },
  { distance: 220, low: 8, high: 17, wide: 18, color: "#483f52", chance: 0.9 },
  { distance: 120, low: 7, high: 13, wide: 15, color: "#352f40", chance: 0.8 },
];

// Paints Vilnius in the evening, as seen from one floor of the tower.
export function cityTexture(floor: number) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const pen = canvas.getContext("2d")!;
  const random = repeatableRandom(7);
  const eyes = floor * 3.2;

  // How far down the picture something is, from its height and its distance.
  const horizon = HEIGHT / 2;
  const down = (height: number, distance: number) =>
    horizon - ((height - eyes) / distance) * CITY_RADIUS * (HEIGHT / CITY_HEIGHT);
  const across = (metres: number, distance: number) => ((metres / distance) * WIDTH) / (2 * Math.PI);

  const sky = pen.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#4d6f8c");
  sky.addColorStop(0.55, "#a9a3a6");
  sky.addColorStop(0.85, "#efb98a");
  sky.addColorStop(1, "#fbd9a4");
  pen.fillStyle = sky;
  pen.fillRect(0, 0, WIDTH, HEIGHT);

  // Hills on the horizon.
  pen.fillStyle = "#a08f95";
  pen.beginPath();
  pen.moveTo(0, HEIGHT);
  for (let x = 0; x <= WIDTH; x += 8) {
    const turn = (x / WIDTH) * Math.PI * 2;
    pen.lineTo(x, horizon - 12 - 7 * Math.sin(turn * 3) - 4 * Math.sin(turn * 7 + 1));
  }
  pen.lineTo(WIDTH, HEIGHT);
  pen.fill();

  for (const row of ROWS) {
    pen.fillStyle = row.color;
    pen.fillRect(0, down(3, row.distance), WIDTH, HEIGHT);

    for (let x = 0; x < WIDTH; ) {
      const width = across(row.wide * (0.6 + random()), row.distance);
      if (random() < row.chance) {
        const tall = row.low + (row.high - row.low) * random() ** 2;
        drawHouse(pen, x, down(tall, row.distance), width, HEIGHT, row, random);
      }
      x += width * 1.08;
    }
  }

  // Treetops close to the tower. From a low floor they fill the lower half.
  for (let x = 0; x < WIDTH; x += 14) {
    const size = across(2.2 + random() * 2, 45);
    pen.fillStyle = random() < 0.5 ? "#2c4038" : "#24362f";
    pen.beginPath();
    pen.arc(x, down(3 + random() * 5, 45) + size / 2, size, 0, Math.PI * 2);
    pen.fill();
  }
  pen.fillRect(0, down(2, 45), WIDTH, HEIGHT);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;

  function drawHouse(
    pen: CanvasRenderingContext2D,
    x: number,
    top: number,
    width: number,
    bottom: number,
    row: (typeof ROWS)[number],
    random: () => number,
  ) {
    pen.fillStyle = row.color;
    pen.fillRect(x, top, width, bottom - top);

    // A pointed roof on the older, lower houses.
    const roof = across(4, row.distance);
    if (row.distance < 1000) {
      pen.beginPath();
      pen.moveTo(x - 1, top);
      pen.lineTo(x + width / 2, top - roof);
      pen.lineTo(x + width + 1, top);
      pen.fill();
    }

    // Lit windows.
    const step = Math.max(5, across(3.4, row.distance));
    pen.fillStyle = "#ffd58c";
    for (let wx = x + step / 2; wx < x + width - step / 2; wx += step) {
      for (let floor = 0; floor < 3; floor++) {
        if (random() < 0.3) pen.fillRect(wx, top + step * (0.5 + floor), step * 0.35, step * 0.5);
      }
    }
  }
}

// Random numbers that are the same every time, so the city never changes.
function repeatableRandom(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
