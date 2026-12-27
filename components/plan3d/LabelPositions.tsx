import { useFrame } from "@react-three/fiber";
import type { RefObject } from "react";
import { Vector3 } from "three";
import type { Room } from "@/lib/planLayouts";

type Props = { rooms: Room[]; labels: RefObject<HTMLDivElement | null> };

const point = new Vector3();

// Moves each label to the middle of its room, every time the picture is drawn.
export default function LabelPositions({ rooms, labels }: Props) {
  useFrame(({ camera, size }) => {
    for (const { name, x, z, width, depth } of rooms) {
      const label = labels.current?.querySelector<HTMLElement>(`[data-room="${name}"]`);
      if (!label) continue;

      // "project" gives the place on screen, from -1 to 1 in both directions.
      point.set(x + width / 2, 0.6, z + depth / 2).project(camera);
      const left = ((point.x + 1) / 2) * size.width;
      const top = ((1 - point.y) / 2) * size.height;
      label.style.transform = `translate(${left}px, ${top}px) translate(-50%, -50%)`;
    }
  });
  return null;
}
