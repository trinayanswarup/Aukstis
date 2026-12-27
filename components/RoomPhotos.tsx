import Image from "next/image";
import { roomPhoto, type Time } from "@/lib/roomPhotos";

type Props = {
  floor: number;
  // The rooms to load. Loading a room early means it is ready when you arrive.
  rooms: string[];
  // The room to show, or null to show what is behind the photos.
  shown: string | null;
  time: Time;
};

// The realistic pictures, on top of the 3D room. Both times of day are loaded, so
// that they fade into each other.
export default function RoomPhotos({ floor, rooms, shown, time }: Props) {
  return rooms.map((room) =>
    (["day", "evening"] as const).map((photoTime) => {
      const visible = room === shown && photoTime === time;
      const opacity = visible ? "opacity-100" : "pointer-events-none opacity-0";
      return (
        <Image
          key={`${room},${photoTime}`}
          src={roomPhoto(floor, room, photoTime)}
          alt={photoTime === "day" ? `${room} by day` : `${room} in the evening`}
          fill
          sizes="(min-aspect-ratio: 2/1) 70vw, 125vh"
          loading="eager"
          draggable={false}
          aria-hidden={!visible}
          className={`object-cover transition-opacity duration-700 motion-reduce:transition-none ${opacity}`}
        />
      );
    }),
  );
}
