"use client";

import { lazy, Suspense, useState } from "react";
import { roomImages } from "@/lib/images";
import { planLayouts } from "@/lib/planLayouts";
import { hasPhotos, type Time } from "@/lib/roomPhotos";
import { use3DReady } from "@/lib/use3DReady";
import FlatImages from "./FlatImages";
import RoomPhotos from "./RoomPhotos";

const Apartment3D = lazy(() => import("./plan3d/Apartment3D"));

// The floor plan and the rooms. Visitors step into a room by clicking it on the
// plan or with the buttons at the bottom.
export default function Gallery({ floor, bedrooms }: { floor: number; bedrooms: number }) {
  const [roomName, setRoomName] = useState<string | null>(null);
  // The room the camera has reached. Until then, the photo of the room waits.
  const [reachedRoom, setReachedRoom] = useState<string | null>(null);
  const [time, setTime] = useState<Time>("day");
  const [wantsPhotos, setWantsPhotos] = useState(true);
  const is3D = use3DReady();
  const photosExist = hasPhotos(floor);

  const { rooms } = planLayouts[bedrooms];
  const room = rooms.find((room) => room.name === roomName);
  // For example all the bedrooms, when the visitor stands in one of them.
  const similarRooms = room ? rooms.filter((other) => other.image === room.image) : [];

  const isThere = !is3D || reachedRoom === roomName;
  const photoRoom = wantsPhotos && isThere ? roomName : null;
  const roomsToLoad = [...new Set([reachedRoom, roomName])].filter((name) => name !== null);

  let hint = "";
  if (room && photosExist && (wantsPhotos || !is3D)) hint = "";
  else if (is3D) hint = room ? "Drag to look around" : "Drag to turn, scroll to zoom, click a room to step inside";
  else if (!room) hint = "Click a room to look inside";

  const flatImages = (
    <FlatImages floor={floor} bedrooms={bedrooms} image={room?.image} onOpenRoom={setRoomName} />
  );

  return (
    <section aria-label="Images" className="relative overflow-hidden">
      {is3D ? (
        <div
          role="group"
          aria-label={room ? `${room.name} on floor ${floor} in 3D` : `3D floor plan of floor ${floor}`}
          className="absolute inset-0"
        >
          <Suspense fallback={flatImages}>
            <Apartment3D
              floor={floor}
              bedrooms={bedrooms}
              roomName={roomName}
              time={photosExist ? time : undefined}
              onArrive={setReachedRoom}
              onOpenRoom={setRoomName}
            />
          </Suspense>
        </div>
      ) : (
        flatImages
      )}

      {photosExist && (
        <RoomPhotos floor={floor} rooms={roomsToLoad} shown={photoRoom} time={time} />
      )}

      {photosExist && room && (
        <div className="absolute top-6 right-6 flex gap-2">
          <Buttons>
            <Choice selected={time === "day"} onClick={() => setTime("day")}>
              Day
            </Choice>
            <Choice selected={time === "evening"} onClick={() => setTime("evening")}>
              Evening
            </Choice>
          </Buttons>
          {is3D && (
            <Buttons>
              <Choice selected={wantsPhotos} onClick={() => setWantsPhotos(true)}>
                Photo
              </Choice>
              <Choice selected={!wantsPhotos} onClick={() => setWantsPhotos(false)}>
                Look around in 3D
              </Choice>
            </Buttons>
          )}
        </div>
      )}

      {hint && room && (
        <p className="pointer-events-none absolute top-6 left-6 rounded bg-ink/80 px-3 py-1">{hint}</p>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-6 flex flex-col items-center gap-2 *:pointer-events-auto">
        {hint && !room && <p className="pointer-events-none!">{hint}</p>}
        {is3D && similarRooms.length > 1 && (
          <Buttons>
            {similarRooms.map(({ name }) => (
              <Choice key={name} selected={name === roomName} onClick={() => setRoomName(name)}>
                {name}
              </Choice>
            ))}
          </Buttons>
        )}
        <Buttons>
          <Choice selected={!room} onClick={() => setRoomName(null)}>
            Floor plan
          </Choice>
          {roomImages.map(({ name }) => (
            <Choice
              key={name}
              selected={room?.image === name}
              onClick={() => setRoomName(rooms.find((room) => room.image === name)?.name ?? null)}
            >
              {name}
            </Choice>
          ))}
        </Buttons>
      </div>
    </section>
  );
}

function Buttons({ children }: { children: React.ReactNode }) {
  return <div className="flex rounded-md bg-ink p-1 whitespace-nowrap">{children}</div>;
}

type ChoiceProps = { selected: boolean; onClick: () => void; children: React.ReactNode };

function Choice({ selected, onClick, children }: ChoiceProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className="cursor-pointer rounded px-4 py-2 hover:bg-panel aria-pressed:bg-cloud aria-pressed:text-ink"
    >
      {children}
    </button>
  );
}
