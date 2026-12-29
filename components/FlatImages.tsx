import Image from "next/image";
import { roomImages } from "@/lib/images";
import type { Room } from "@/lib/planLayouts";
import { hasPhotos, roomPhoto, type Time } from "@/lib/roomPhotos";
import FloorPlan from "./FloorPlan";

type Props = {
  floor: number;
  bedrooms: number;
  // The room to show, or undefined for the floor plan.
  room?: Room;
  time: Time;
  onOpenRoom: (name: string) => void;
};

// The flat floor plan and room images. They show while the 3D model loads, and
// when there is no 3D.
export default function FlatImages({ floor, bedrooms, room, time, onOpenRoom }: Props) {
  const image = room?.image;

  function fade(shown: boolean) {
    const opacity = shown ? "opacity-100" : "pointer-events-none opacity-0";
    return `transition-opacity duration-500 motion-reduce:transition-none ${opacity}`;
  }

  return (
    <>
      <div aria-hidden={image !== undefined} className={fade(!image)}>
        <FloorPlan
          floor={floor}
          bedrooms={bedrooms}
          visible={!image}
          onOpenRoom={onOpenRoom}
          className="inset-x-6 top-20 bottom-28"
        />
      </div>
      {roomImages.map(({ name, src }) => (
        <Image
          key={src}
          src={src}
          alt={`${name} on floor ${floor}`}
          fill
          sizes="70vw"
          aria-hidden={name !== image}
          className={`object-cover ${fade(name === image)}`}
        />
      ))}
      {room && hasPhotos(bedrooms) && (
        <Image
          src={roomPhoto(bedrooms, room.name, time)}
          alt={`${room.name} on floor ${floor}, by ${time}`}
          fill
          sizes="(min-aspect-ratio: 2/1) 70vw, 125vh"
          loading="eager"
          className="object-cover"
        />
      )}
    </>
  );
}
