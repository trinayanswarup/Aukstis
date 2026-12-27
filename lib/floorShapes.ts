// The clickable outline of each floor, drawn on top of public/images/tower.svg.
//
// Points are "x,y" pairs, measured in an image that is 1920 wide and 1080 high.
// When you replace the tower image, redraw these to match it.
export const IMAGE_WIDTH = 1920;
export const IMAGE_HEIGHT = 1080;

export const floorShapes: Record<number, string> = {
  1: "1043,769 1143,760 1373,766 1373,817 1294,834 1043,821",
  2: "1043,717 1143,714 1373,716 1373,766 1294,777 1043,769",
  3: "1043,666 1294,664 1373,666 1373,716 1294,721 1043,717",
  4: "1043,614 1294,607 1373,616 1373,666 1143,668 1043,666",
  5: "1075,561 1294,551 1368,565 1368,616 1166,620 1075,613",
  6: "1075,509 1294,494 1368,515 1368,565 1166,573 1075,561",
  7: "1075,456 1294,438 1368,464 1368,515 1166,526 1075,509",
  8: "1075,404 1294,381 1368,414 1368,464 1166,479 1075,456",
  9: "1108,348 1294,325 1362,360 1362,411 1190,427 1108,401",
  10: "1108,295 1294,268 1362,309 1362,360 1190,379 1108,348",
  11: "1108,242 1294,211 1362,258 1362,309 1190,331 1108,295",
  12: "1108,180 1294,145 1362,198 1362,258 1190,283 1108,242",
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
