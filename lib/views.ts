import type { Time } from "./roomPhotos";

// The photos of Vilnius behind the windows. The photographers are named in the
// README.

export type View = {
  // A file in public/images/3d, without ".webp".
  photo: string;
  // How far down the photo the horizon is: 0 is the top, 1 is the bottom.
  horizon: number;
  night: boolean;
};

const sunset: View = { photo: "vilnius-sunset", horizon: 0.46, night: false };
// The dusk photo, turned into a sunny day with AI.
const day: View = { photo: "vilnius-day", horizon: 0.43, night: false };
const dusk: View = { photo: "vilnius-dusk", horizon: 0.43, night: true };

// Low floors look over the treetops, high floors look down on the Old Town. Where
// visitors can choose the time, that decides which photo fits.
export function viewFrom(floor: number, time?: Time) {
  if (time) return time === "day" ? day : dusk;
  return floor <= 7 ? sunset : dusk;
}
