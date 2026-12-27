"use client";

import { Canvas } from "@react-three/fiber";
import { useRef, useState } from "react";
import type { Group } from "three";
import { planLayouts } from "@/lib/planLayouts";
import { roomPanorama, type Time } from "@/lib/roomPhotos";
import { viewFrom } from "@/lib/views";
import { wallPieces } from "@/lib/wallPieces";
import BathroomTiles from "./BathroomTiles";
import Box from "./Box";
import Camera, { PLAN_FIELD_OF_VIEW } from "./Camera";
import Ceiling from "./Ceiling";
import Curtains from "./Curtains";
import FurniturePiece from "./FurniturePiece";
import FurnitureTop from "./FurnitureTop";
import { CEILING, CUT, TILES } from "./heights";
import LabelPositions from "./LabelPositions";
import Lights from "./Lights";
import Outside from "./Outside";
import RoomFloor from "./RoomFloor";
import RoomLabel from "./RoomLabel";
import RoomPanorama from "./RoomPanorama";
import SpeedCheck from "./SpeedCheck";
import Terrace from "./Terrace";
import UpperParts from "./UpperParts";
import { Wall, WallTop } from "./Wall";

// How many pixels are drawn per pixel on screen. It starts sharp, and slow
// computers get one step less each time they can't keep up.
const SHARPNESS = [1.5, 1, 0.7];

type Props = {
  floor: number;
  bedrooms: number;
  // The room the visitor stands in, or null to see the whole plan.
  roomName: string | null;
  // Only for floors with realistic pictures.
  time?: Time;
  // The room the camera has reached.
  reachedRoom: string | null;
  onArrive: (roomName: string | null) => void;
  onOpenRoom: (name: string) => void;
};

// The apartment as a 3D model, built from its layout in lib/planLayouts.ts.
export default function Apartment3D(props: Props) {
  const { floor, bedrooms, roomName, time, reachedRoom, onArrive, onOpenRoom } = props;
  // The room the visitor points at, or has reached with the keyboard.
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const labels = useRef<HTMLDivElement>(null);
  const model = useRef<Group>(null);

  const layout = planLayouts[bedrooms];
  const { width, depth, terrace, rooms, furniture } = layout;
  const room = rooms.find((room) => room.name === roomName);
  const inside = room !== undefined;
  const view = viewFrom(floor, time);
  const walls = wallPieces(layout);
  const windows = walls.filter((piece) => piece.kind === "window");
  const bathrooms = rooms.filter((room) => room.image === "Bathroom");

  // There is no need to draw the 3D model behind a realistic picture.
  function hideModel(hidden: boolean) {
    if (model.current) model.current.visible = !hidden;
  }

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
        camera={{ fov: PLAN_FIELD_OF_VIEW, position: [width / 2, 25, depth / 2] }}
        className={activeRoom ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"}
      >
        <Lights view={view} layout={layout} room={room} />
        <group ref={model}>
          <Outside view={view} x={width / 2} z={depth / 2} />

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
              clickable={!inside}
              onPoint={setActiveRoom}
              onOpenRoom={openRoom}
            />
          ))}
          {walls.map((piece) => (
            <Wall key={`${piece.along},${piece.x},${piece.z}`} piece={piece} />
          ))}
          {windows.map((piece) => (
            <Curtains key={`${piece.x},${piece.z}`} layout={layout} piece={piece} from={0.03} to={CUT} />
          ))}
          {bathrooms.map((room) => (
            <BathroomTiles key={room.name} layout={layout} room={room} from={0.09} to={CUT} />
          ))}
          {furniture.map((item) => (
            <FurniturePiece key={`${item.kind},${item.x},${item.z}`} item={item} />
          ))}

          <UpperParts>
            {walls.map((piece) => (
              <WallTop key={`${piece.along},${piece.x},${piece.z}`} piece={piece} />
            ))}
            {windows.map((piece) => (
              <Curtains key={`${piece.x},${piece.z}`} layout={layout} piece={piece} from={CUT} to={CEILING - 0.15} />
            ))}
            {bathrooms.map((room) => (
              <BathroomTiles key={room.name} layout={layout} room={room} from={CUT} to={TILES} />
            ))}
            {furniture.map((item) => (
              <FurnitureTop key={`${item.kind},${item.x},${item.z}`} item={item} />
            ))}
            {rooms.map((room) => (
              <Ceiling key={room.name} room={room} />
            ))}
          </UpperParts>
        </group>

        {/* The next room loads while you walk there, and its other time of day after that. */}
        {time &&
          rooms
            .filter((room) => room.view && [reachedRoom, roomName].includes(room.name))
            .flatMap((room) =>
              (["day", "night"] as const)
                .filter((pictureTime) => pictureTime === time || room.name === reachedRoom)
                .map((pictureTime) => (
                  <RoomPanorama
                    key={`${room.name},${pictureTime}`}
                    room={room}
                    onCover={hideModel}
                    src={roomPanorama(bedrooms, room.name, pictureTime)}
                    shown={room.name === roomName && roomName === reachedRoom && pictureTime === time}
                  />
                )),
            )}

        <SpeedCheck onSlow={() => setStep((step) => Math.min(step + 1, SHARPNESS.length - 1))} />
        <Camera layout={layout} room={room} onArrive={onArrive} />
        <LabelPositions rooms={rooms} labels={labels} />
      </Canvas>

      {/* Hidden rather than removed, so the labels keep their positions. */}
      <div ref={labels} hidden={inside}>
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
