import { useEffect, useMemo } from "react";
import type { Room } from "@/lib/planLayouts";
import { edgeShadowTexture, floorTexture } from "./floorTexture";

type Props = {
  room: Room;
  active: boolean;
  clickable: boolean;
  onPoint: (name: string | null) => void;
  onOpenRoom: (name: string) => void;
};

// The floor of one room. Rooms that have an image light up when you point at
// them, and open the image when you click.
export default function RoomFloor({ room, active, clickable, onPoint, onOpenRoom }: Props) {
  const { name, x, z, width, depth, floor, image } = room;
  const middleX = x + width / 2;
  const middleZ = z + depth / 2;

  const texture = useMemo(() => floorTexture(floor, width, depth), [floor, width, depth]);
  const shadow = useMemo(() => edgeShadowTexture(width, depth), [width, depth]);
  useEffect(() => () => texture.dispose(), [texture]);
  useEffect(() => () => shadow.dispose(), [shadow]);

  return (
    <>
      <mesh position={[middleX, 0, middleZ]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial map={texture} roughness={0.8} />
      </mesh>

      <mesh position={[middleX, 0.004, middleZ]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>

      {image && clickable && (
        // An invisible box that fills the room, so furniture is clickable too.
        <mesh
          position={[middleX, 0.62, middleZ]}
          onPointerOver={(event) => {
            event.stopPropagation();
            onPoint(name);
          }}
          onPointerOut={() => onPoint(null)}
          onClick={(event) => {
            event.stopPropagation();
            // More than a few pixels of movement means turning, not clicking.
            if (event.delta < 6) onOpenRoom(name);
          }}
        >
          <boxGeometry args={[width - 0.16, 1.18, depth - 0.16]} />
          <meshBasicMaterial color="#f2b552" transparent opacity={active ? 0.3 : 0} depthWrite={false} />
        </mesh>
      )}
    </>
  );
}
