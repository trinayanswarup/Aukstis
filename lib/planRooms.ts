// Where each room is on the flat floor plan images, so visitors can click it.
// The 3D model does not use this. It is built from lib/planLayouts.ts.
//
// Positions are percentages of the plan image, measured from its top left corner.
// When you replace a plan image, change these to match it.
export type PlanRoom = {
  name: string;
  // Which image to open. It must be a name from roomImages in lib/images.ts.
  image: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

// The number is how many bedrooms the plan has. The hall, entry and terrace are
// left out because they have no image.
export const planRooms: Record<number, PlanRoom[]> = {
  1: [
    { name: "Living room", image: "Living room", left: 21.6, top: 6.6, width: 42.0, height: 54.3 },
    { name: "Kitchen", image: "Kitchen", left: 21.6, top: 60.9, width: 42.0, height: 32.6 },
    { name: "Bedroom", image: "Bedroom", left: 63.6, top: 6.6, width: 29.0, height: 43.4 },
    { name: "Bathroom", image: "Bathroom", left: 76.5, top: 60.9, width: 16.1, height: 32.6 },
  ],
  2: [
    { name: "Living room", image: "Living room", left: 19.7, top: 7.5, width: 39.3, height: 47.2 },
    { name: "Kitchen", image: "Kitchen", left: 19.7, top: 54.7, width: 28.1, height: 37.8 },
    { name: "Bedroom 1", image: "Bedroom", left: 59.0, top: 7.5, width: 33.7, height: 47.2 },
    { name: "Bathroom", image: "Bathroom", left: 47.8, top: 64.2, width: 16.8, height: 28.3 },
    { name: "Bedroom 2", image: "Bedroom", left: 64.6, top: 64.2, width: 28.1, height: 28.3 },
  ],
  3: [
    { name: "Living room", image: "Living room", left: 19.3, top: 6.2, width: 36.4, height: 48.1 },
    { name: "Kitchen", image: "Kitchen", left: 19.3, top: 54.4, width: 26.0, height: 39.4 },
    { name: "Bedroom 1", image: "Bedroom", left: 55.7, top: 6.2, width: 18.2, height: 48.1 },
    { name: "Bedroom 2", image: "Bedroom", left: 73.9, top: 6.2, width: 18.2, height: 48.1 },
    { name: "Bathroom", image: "Bathroom", left: 45.3, top: 63.1, width: 13.0, height: 30.6 },
    { name: "Bedroom 3", image: "Bedroom", left: 58.3, top: 63.1, width: 20.8, height: 30.6 },
    { name: "Shower", image: "Bathroom", left: 79.1, top: 63.1, width: 13.0, height: 30.6 },
  ],
  4: [
    { name: "Living room", image: "Living room", left: 17.6, top: 8.5, width: 32.9, height: 47.5 },
    { name: "Kitchen", image: "Kitchen", left: 17.6, top: 55.9, width: 23.5, height: 35.6 },
    { name: "Bedroom 1", image: "Bedroom", left: 50.5, top: 8.5, width: 21.2, height: 47.5 },
    { name: "Bedroom 2", image: "Bedroom", left: 71.6, top: 8.5, width: 21.2, height: 47.5 },
    { name: "Bathroom", image: "Bathroom", left: 41.1, top: 63.8, width: 11.8, height: 27.7 },
    { name: "Bedroom 3", image: "Bedroom", left: 52.8, top: 63.8, width: 15.3, height: 27.7 },
    { name: "Bedroom 4", image: "Bedroom", left: 68.1, top: 63.8, width: 15.3, height: 27.7 },
    { name: "Shower", image: "Bathroom", left: 83.4, top: 63.8, width: 9.4, height: 27.7 },
  ],
};
