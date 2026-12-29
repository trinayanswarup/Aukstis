import { Canvas } from "@react-three/fiber";
import { useCallback, useState } from "react";
import RoomPictures, { type RoomPicturesProps } from "./RoomPictures";
import ViewShift from "./ViewShift";

// How sharp the walk is, compared to the screen. If the computer can't keep up, it
// takes a step down. You hardly see that while you move.
const WALK_SHARPNESS = [undefined, 0.7, 0.5];

type Props = Omit<RoomPicturesProps, "onReady" | "onWalk" | "onSlow"> & {
  label: string;
  // How many pixels on the right are covered by the panel.
  covered: number;
};

// The realistic rooms, on top of the 3D floor plan. Visitors stand in the middle
// and drag to look around.
export default function RoomViewer({ label, covered, ...pictures }: Props) {
  const [ready, setReady] = useState(false);
  const [walking, setWalking] = useState(false);
  const [step, setStep] = useState(0);
  const onReady = useCallback((isReady: boolean) => setReady(isReady), []);
  const { room } = pictures;
  const shown = ready && room !== undefined;

  return (
    <>
      <div
        role="group"
        aria-label={label}
        tabIndex={shown ? 0 : -1}
        inert={!shown}
        className={`absolute inset-0 -outline-offset-4 transition-opacity duration-500 ${shown ? "" : "pointer-events-none opacity-0"}`}
      >
        {/* "demand" draws a new picture only when something changes, to save battery.
            "flat" keeps the colours of the pictures. */}
        <Canvas
          flat
          frameloop="demand"
          dpr={(walking && WALK_SHARPNESS[step]) || [1, 1.5]}
          camera={{ fov: 62, near: 0.1, far: 150, position: [0, 0, 0] }}
          className="cursor-grab touch-none active:cursor-grabbing"
        >
          <RoomPictures
            {...pictures}
            onReady={onReady}
            onWalk={setWalking}
            onSlow={() => setStep((now) => Math.min(now + 1, WALK_SHARPNESS.length - 1))}
          />
          <ViewShift covered={covered} />
        </Canvas>
      </div>

      {/* Only appears when the picture takes long to load. */}
      {room && !ready && (
        <p
          role="status"
          className="appear-late glass absolute top-1/2 left-5 rounded-lg px-4 py-2"
        >
          Opening {room.name}…
        </p>
      )}
    </>
  );
}
