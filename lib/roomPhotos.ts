// The realistic pictures of the rooms. They are made with AI from our own 3D
// rooms, so they show the same room from the same place.

export type Time = "day" | "evening";

// The floors that have a picture of every room, by day and in the evening. For
// floor 9 they are in public/images/rooms/floor-9.
const floorsWithPhotos = [9];

export function hasPhotos(floor: number) {
  return floorsWithPhotos.includes(floor);
}

// For example /images/rooms/floor-9/living-room-day.webp
export function roomPhoto(floor: number, roomName: string, time: Time) {
  const file = roomName.toLowerCase().replaceAll(" ", "-");
  return `/images/rooms/floor-${floor}/${file}-${time}.webp`;
}
