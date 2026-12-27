// true: the floor pages show the 3D model. false: they show the flat floor plans
// and the room images below, for example when you have your own photos.
export const show3D = true;

// Every image on the site is listed here. To use your own, put the files in
// public/images and change the paths below.

export const towerImage = "/images/tower.webp";

// One floor plan for each number of bedrooms.
export function floorPlanImage(bedrooms: number) {
  return `/images/plans/${bedrooms}-bedroom.svg`;
}

export const roomImages = [
  { name: "Living room", src: "/images/rooms/living-room.svg" },
  { name: "Kitchen", src: "/images/rooms/kitchen.svg" },
  { name: "Bedroom", src: "/images/rooms/bedroom.svg" },
  { name: "Bathroom", src: "/images/rooms/bathroom.svg" },
];
