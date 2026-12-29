"use client";

import { Canvas } from "@react-three/fiber";
import { useRef, useState } from "react";
import { planLayouts, type Room } from "@/lib/planLayouts";
import { wallPieces } from "@/lib/wallPieces";
import ViewShift from "../rooms/ViewShift";
import BathroomTiles from "./BathroomTiles";
import Box from "./Box";
import Camera, { FIELD_OF_VIEW } from "./Camera";
import Curtains from "./Curtains";
import FurniturePiece from "./FurniturePiece";
import LabelPositions from "./LabelPositions";
import Lights from "./Lights";
import RoomFloor from "./RoomFloor";
import RoomLabel from "./RoomLabel";
import SpeedCheck from "./SpeedCheck";
import Terrace from "./Terrace";
import Wall from "./Wall";

// How many pixels are drawn per pixel on screen. It starts sharp, and slow
// computers get one step less each time they can't keep up.
const SHARPNESS = [1.5, 1, 0.7];

type Props = {
  bedrooms: number;
  // The room the visitor is in, or undefined to see the whole plan.
  room?: Room;
  // How many pixels on the right are covered by the panel.
  covered: number;
  resets: number;
  onOpenRoom: (name: string) => void;
};

// The floor plan as a 3D model, built from its layout in lib/planLayouts.ts.
export default function Apartment3D({ bedrooms, room, covered, resets, onOpenRoom }: Props) {
  // The room the visitor points at, or has reached with the keyboard.
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const labels = useRef<HTMLDivElement>(null);

  const layout = planLayouts[bedrooms];
  const { width, depth, terrace, rooms, furniture } = layout;
  const walls = wallPieces(layout);

  function openRoom(name: string) {
    setActiveRoom(null);
    onOpenRoom(name);
  }

  return (
    <>
      {/* "demand" draws a new picture only when something changes, to save battery. */}
      <Canvas
        frameloop="demand"
        shadows="percentage"
        dpr={[Math.min(SHARPNESS[step], 1), SHARPNESS[step]]}
        camera={{ fov: FIELD_OF_VIEW, position: [width / 2, 25, depth / 2] }}
        className={activeRoom ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}
      >
        <Lights layout={layout} />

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
        {walls.map((piece) => (
          <Wall key={`${piece.along},${piece.x},${piece.z}`} piece={piece} />
        ))}
        {walls
          .filter((piece) => piece.kind === "window")
          .map((piece) => (
            <Curtains key={`${piece.x},${piece.z}`} layout={layout} piece={piece} />
          ))}
        {rooms
          .filter((room) => room.image === "Bathroom")
          .map((room) => (
            <BathroomTiles key={room.name} layout={layout} room={room} />
          ))}
        {furniture.map((item) => (
          <FurniturePiece key={`${item.kind},${item.x},${item.z}`} item={item} />
        ))}

        <SpeedCheck onSlow={() => setStep((step) => Math.min(step + 1, SHARPNESS.length - 1))} />
        <Camera layout={layout} room={room} covered={covered} resets={resets} />
        <ViewShift covered={covered} />
        <LabelPositions rooms={rooms} labels={labels} />
      </Canvas>

      {/* Hidden rather than removed, so the labels keep their positions. */}
      <div ref={labels} hidden={room !== undefined}>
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
