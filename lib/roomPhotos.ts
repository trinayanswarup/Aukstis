// The realistic pictures of the rooms. They are made with AI from our own 3D
// rooms, so they show the same room from the same place.

export type Time = "day" | "night";

// The floors that have pictures of every room, by day and at night. For floor 9
// they are in public/images/rooms/floor-9.
const floorsWithPhotos = [9];

export function hasPhotos(floor: number) {
  return floorsWithPhotos.includes(floor);
}

// What you see when you enter, for browsers that can't show 3D. For example
// /images/rooms/floor-9/living-room-day.webp
export function roomPhoto(floor: number, roomName: string, time: Time) {
  const file = roomName.toLowerCase().replaceAll(" ", "-");
  return `/images/rooms/floor-${floor}/${file}-${time}.webp`;
}

// The room all around you: a strip of 360 degrees wide, with the direction you
// look in when you enter in its middle.
export function roomPanorama(floor: number, roomName: string, time: Time) {
  return roomPhoto(floor, roomName, time).replace(".webp", "-360.webp");
}
