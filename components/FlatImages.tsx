import Image from "next/image";
import { roomImages } from "@/lib/images";
import FloorPlan from "./FloorPlan";

type Props = {
  floor: number;
  bedrooms: number;
  // The room image to show, or undefined for the floor plan.
  image?: string;
  onOpenRoom: (name: string) => void;
};

// The flat floor plan and room images. They show while the 3D model loads, and
// when there is no 3D.
export default function FlatImages({ floor, bedrooms, image, onOpenRoom }: Props) {
  function fade(shown: boolean) {
    const opacity = shown ? "opacity-100" : "pointer-events-none opacity-0";
    return `transition-opacity duration-500 motion-reduce:transition-none ${opacity}`;
  }

  return (
    <>
      <div aria-hidden={image !== undefined} className={fade(!image)}>
        <FloorPlan floor={floor} bedrooms={bedrooms} visible={!image} onOpenRoom={onOpenRoom} />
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
    </>
  );
}
