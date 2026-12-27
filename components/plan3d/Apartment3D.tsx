"use client";

import { Canvas } from "@react-three/fiber";
import { useRef, useState } from "react";
import { planLayouts } from "@/lib/planLayouts";
import { wallPieces } from "@/lib/wallPieces";
import Box from "./Box";
import Camera, { FIELD_OF_VIEW } from "./Camera";
import FurniturePiece from "./FurniturePiece";
import LabelPositions from "./LabelPositions";
import RoomFloor from "./RoomFloor";
import RoomLabel from "./RoomLabel";
import Terrace from "./Terrace";
import Wall from "./Wall";

type Props = {
  bedrooms: number;
  visible: boolean;
  onOpenRoom: (image: string) => void;
};

// The apartment as a 3D model, built from its layout in lib/planLayouts.ts.
export default function Apartment3D({ bedrooms, visible, onOpenRoom }: Props) {
  // The room the visitor points at, or has reached with the keyboard.
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const labels = useRef<HTMLDivElement>(null);

  const layout = planLayouts[bedrooms];
  const { width, depth, terrace, rooms } = layout;

  function openRoom(image: string) {
    setActiveRoom(null);
    onOpenRoom(image);
  }

  return (
    <>
      {/* "demand" draws a new picture only when something changes, to save battery. */}
      <Canvas
        frameloop="demand"
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ fov: FIELD_OF_VIEW, position: [width / 2, 25, depth / 2] }}
        className={activeRoom ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}
      >
        {/* Soft light from everywhere, and evening sun from the terrace side. */}
        <hemisphereLight args={["#fff4e2", "#a08f7c", 1.7]} />
        <directionalLight
          position={[-9, 13, depth + 5]}
          intensity={2.4}
          color="#ffdcae"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-16}
          shadow-camera-right={16}
          shadow-camera-top={16}
          shadow-camera-bottom={-16}
          shadow-camera-far={50}
          shadow-normalBias={0.03}
        />

        {/* The slab under the apartment and the terrace. */}
        <Box at={[-0.14, -0.3, -0.14]} size={[width + 0.28, 0.29, depth + 0.28]} color="#8d8478" />
        <Box
          at={[terrace.x, -0.3, terrace.z]}
          size={[terrace.width - 0.14, 0.19, terrace.depth]}
          color="#6f685f"
        />

        <Terrace {...terrace} />
        {rooms.map((room) => (
          <RoomFloor
            key={room.name}
            room={room}
            active={room.name === activeRoom}
            onPoint={setActiveRoom}
            onOpenRoom={openRoom}
          />
        ))}
        {wallPieces(layout).map((piece) => (
          <Wall key={`${piece.along},${piece.x},${piece.z}`} piece={piece} />
        ))}
        {layout.furniture.map((item) => (
          <FurniturePiece key={`${item.kind},${item.x},${item.z}`} item={item} />
        ))}

        <Camera layout={layout} />
        <LabelPositions rooms={rooms} labels={labels} />
      </Canvas>

      {/* Hidden rather than removed, so the labels keep their positions. */}
      <div ref={labels} hidden={!visible}>
        {rooms.map((room) => (
          <RoomLabel
            key={room.name}
            room={room}
            active={room.name === activeRoom}
            onPoint={setActiveRoom}
            onOpenRoom={openRoom}
          />
        ))}
      </div>
    </>
  );
}
