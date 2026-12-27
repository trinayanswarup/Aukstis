// The clickable outline of each floor, drawn on top of public/images/tower.webp.
//
// Points are "x,y" pairs, measured in an image that is 1920 wide and 1080 high.
// When you replace the tower image, redraw these to match it.
export const IMAGE_WIDTH = 1920;
export const IMAGE_HEIGHT = 1080;

export const floorShapes: Record<number, string> = {
  1: "1043,821 1294,834 1373,817 1373,766 1294,777 1043,769",
  2: "1043,769 1294,777 1373,766 1373,716 1294,721 1043,717",
  3: "1043,717 1294,721 1373,716 1373,666 1294,664 1043,666",
  4: "1043,666 1294,664 1373,666 1373,616 1294,607 1043,614",
  5: "1043,614 1294,607 1368,616 1368,565 1294,551 1075,561 1075,582 1043,584",
  6: "1075,561 1294,551 1368,565 1368,515 1294,494 1075,509",
  7: "1075,509 1294,494 1368,515 1368,464 1294,438 1075,456",
  8: "1075,456 1294,438 1368,464 1368,414 1294,381 1075,404",
  9: "1075,404 1294,381 1362,411 1362,360 1294,325 1108,348 1108,369 1075,372",
  10: "1108,348 1294,325 1362,360 1362,309 1294,268 1108,295",
  11: "1108,295 1294,268 1362,309 1362,258 1294,211 1108,242",
  12: "1108,242 1294,211 1362,258 1362,194 1294,141 1108,176",
};

// Where a floor sits in the image: its left edge and its middle, in percent.
export function floorPosition(floor: number) {
  const points = floorShapes[floor].split(" ").map((point) => point.split(",").map(Number));
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return {
    left: (Math.min(...xs) / IMAGE_WIDTH) * 100,
    middleX: ((Math.min(...xs) + Math.max(...xs)) / 2 / IMAGE_WIDTH) * 100,
    middleY: ((Math.min(...ys) + Math.max(...ys)) / 2 / IMAGE_HEIGHT) * 100,
  };
}
