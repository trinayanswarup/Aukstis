// The realistic pictures of the rooms. They are made with AI from our own 3D
// rooms, so they show the same room from the same place.

export type Time = "day" | "night";

// The layouts that have pictures of every room, by day and at night. The number is
// how many bedrooms the layout has. All floors with that layout share the pictures
// in a folder such as public/images/rooms/2-bedroom.
const layoutsWithPhotos = [1, 2, 3, 4];

export function hasPhotos(bedrooms: number) {
  return layoutsWithPhotos.includes(bedrooms);
}

// What you see when you enter, for browsers that can't show 3D. For example
// /images/rooms/2-bedroom/living-room-day.webp
export function roomPhoto(bedrooms: number, roomName: string, time: Time) {
  const file = roomName.toLowerCase().replaceAll(" ", "-");
  return `/images/rooms/${bedrooms}-bedroom/${file}-${time}.webp`;
}

// The room all around you: a strip of 360 degrees wide, with the direction you
// look in when you enter in its middle.
export function roomPanorama(bedrooms: number, roomName: string, time: Time) {
  return roomPhoto(bedrooms, roomName, time).replace(".webp", "-360.webp");
}
