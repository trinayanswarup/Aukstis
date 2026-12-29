import Image from "next/image";
import { floorPlanImage } from "@/lib/images";
import { planRooms } from "@/lib/planRooms";

type Props = {
  floor: number;
  bedrooms: number;
  visible: boolean;
  onOpenRoom: (name: string) => void;
  // Where the plan goes.
  className: string;
};

// The floor plan image, with an invisible button on top of each room.
export default function FloorPlan({ floor, bedrooms, visible, onOpenRoom, className }: Props) {
  return (
    <div className={`plan-area absolute flex items-center justify-center ${className}`}>
      <div className="plan relative">
        <Image
          src={floorPlanImage(bedrooms)}
          alt={`Floor plan of floor ${floor}`}
          fill
          preload
          sizes="70vw"
          className="object-contain"
        />
        {visible &&
          planRooms[bedrooms].map((room) => (
            <button
              key={room.name}
              type="button"
              aria-label={`Look inside: ${room.name}`}
              onClick={() => onOpenRoom(room.name)}
              className="absolute cursor-pointer rounded border-3 border-transparent transition-colors hover:border-amber hover:bg-amber/25 focus-visible:border-amber focus-visible:bg-amber/25"
              style={{
                left: `${room.left}%`,
                top: `${room.top}%`,
                width: `${room.width}%`,
                height: `${room.height}%`,
              }}
            />
          ))}
      </div>
    </div>
  );
}
