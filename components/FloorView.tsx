"use client";

import Link from "next/link";
import { lazy, Suspense, useCallback, useRef, useState } from "react";
import { formatPrice } from "@/lib/format";
import { roomImages } from "@/lib/images";
import { planLayouts } from "@/lib/planLayouts";
import { hasPhotos, type Time } from "@/lib/roomPhotos";
import type { Unit } from "@/lib/types";
import { use3DReady } from "@/lib/use3DReady";
import { isFullscreenNow, useFullscreen } from "@/lib/useFullscreen";
import { ButtonBar, Choice, IconButton } from "./Buttons";
import FlatImages from "./FlatImages";
import FloorArrows from "./FloorArrows";
import Icon from "./Icon";
import MiniPlan from "./MiniPlan";
import UnitPanel from "./UnitPanel";

const Apartment3D = lazy(() => import("./plan3d/Apartment3D"));
const RoomViewer = lazy(() => import("./rooms/RoomViewer"));

// The panel with its space on the right, in pixels.
const PANEL = 400;

type Props = { unit: Unit; hasFloorBelow: boolean; hasFloorAbove: boolean };

// The page of one floor: the floor plan, the realistic rooms, and the details in a
// panel that visitors can hide.
export default function FloorView({ unit, hasFloorBelow, hasFloorAbove }: Props) {
  const { floor, bedrooms } = unit;
  const layout = planLayouts[bedrooms];
  const photosExist = hasPhotos(bedrooms);

  const [roomName, setRoomName] = useState<string | null>(null);
  const [time, setTime] = useState<Time>("day");
  // One more every time the visitor asks for the first view again.
  const [resets, setResets] = useState(0);
  // In fullscreen, the panel starts hidden.
  const [panelOpen, setPanelOpen] = useState(() => !isFullscreenNow());
  const fullscreen = useFullscreen(useCallback((isOn: boolean) => setPanelOpen(!isOn), []));

  // Without 3D, or when a room picture can't be loaded, visitors see flat images.
  const [failed, setFailed] = useState(false);
  const is3D = use3DReady() && !failed;
  const onFail = useCallback(() => setFailed(true), []);

  // Turning the arrow on the small plan directly is faster than drawing the page again.
  const arrow = useRef<HTMLDivElement>(null);
  const onTurn = useCallback((turn: number) => {
    if (arrow.current) arrow.current.style.rotate = `${-turn}rad`;
  }, []);

  const room = layout.rooms.find((room) => room.name === roomName);
  // For example all the bedrooms, when the visitor stands in one of them.
  const similarRooms = room ? layout.rooms.filter((other) => other.image === room.image) : [];
  const covered = panelOpen ? PANEL : 0;

  let hint = "";
  if (is3D) hint = room ? "Drag to look around" : "Drag to turn, scroll to zoom, click a room to step inside";
  else if (!room) hint = "Click a room to look inside";

  const flatImages = (
    <div className="absolute inset-y-0 left-0" style={{ right: covered }}>
      <FlatImages floor={floor} bedrooms={bedrooms} room={room} time={time} onOpenRoom={setRoomName} />
    </div>
  );

  return (
    <main className="relative h-dvh overflow-hidden">
      <section aria-label="Floor plan and rooms" className="absolute inset-0">
        {is3D ? (
          <Suspense fallback={flatImages}>
            <div
              role="group"
              aria-label={`3D floor plan of floor ${floor}`}
              inert={room !== undefined}
              className="absolute inset-0"
            >
              <Apartment3D
                bedrooms={bedrooms}
                room={room}
                covered={covered}
                resets={resets}
                onOpenRoom={setRoomName}
              />
            </div>
            <RoomViewer
              label={`${room?.name ?? "Room"} on floor ${floor}. Turn with the arrow keys.`}
              rooms={layout.rooms}
              bedrooms={bedrooms}
              room={room}
              time={time}
              covered={covered}
              resets={resets}
              onTurn={onTurn}
              onFail={onFail}
            />
          </Suspense>
        ) : (
          flatImages
        )}
      </section>

      {/* Everything on top of the pictures. It leaves room for the panel. */}
      <div
        className="@container pointer-events-none absolute inset-y-0 left-0 transition-[right] duration-500 ease-out motion-reduce:transition-none"
        style={{ right: covered }}
      >
        <div className="absolute inset-x-5 top-5 flex items-start justify-between gap-3">
          <Link
            href="/"
            className="glass pointer-events-auto flex h-12 items-center gap-2 rounded-lg pr-5 pl-3 transition-colors duration-300 hover:text-amber"
          >
            <Icon name="left" />
            The building
          </Link>

          <div className="flex flex-wrap justify-end gap-3">
            {photosExist && room && (
              <ButtonBar>
                <Choice selected={time === "day"} onClick={() => setTime("day")}>
                  Day
                </Choice>
                <Choice selected={time === "night"} onClick={() => setTime("night")}>
                  Night
                </Choice>
              </ButtonBar>
            )}
            <ButtonBar>
              {is3D && (
                <IconButton icon="reset" label="Back to the first view" onClick={() => setResets(resets + 1)} />
              )}
              <IconButton
                icon={fullscreen.isFullscreen ? "shrink" : "expand"}
                label={fullscreen.isFullscreen ? "Leave fullscreen" : "Fullscreen"}
                onClick={fullscreen.toggle}
              />
            </ButtonBar>
            {!panelOpen && (
              <ButtonBar>
                <p className="flex items-center gap-4 px-4">
                  <span>Floor {floor}</span>
                  <span className="text-soft">{formatPrice(unit.price_eur)}</span>
                </p>
                <FloorArrows floor={floor} hasFloorBelow={hasFloorBelow} hasFloorAbove={hasFloorAbove} />
                <Choice selected={false} onClick={() => setPanelOpen(true)}>
                  Show details
                </Choice>
              </ButtonBar>
            )}
          </div>
        </div>

        <div className="absolute inset-x-5 bottom-5 grid grid-cols-[1fr_auto_1fr] items-end gap-4">
          <div className="hidden @[790px]:block">
            {is3D && room && (
              <MiniPlan layout={layout} room={room} arrow={arrow} onOpenRoom={setRoomName} />
            )}
          </div>
          <div className="col-start-2 flex flex-col items-center gap-2">
            {hint && (
              <p key={hint} className={room ? "hint glass rounded-lg px-4 py-2" : "text-soft"}>
                {hint}
              </p>
            )}
            {(is3D || photosExist) && similarRooms.length > 1 && (
              <ButtonBar>
                {similarRooms.map(({ name }) => (
                  <Choice key={name} selected={name === roomName} onClick={() => setRoomName(name)}>
                    {name}
                  </Choice>
                ))}
              </ButtonBar>
            )}
            <ButtonBar>
              <Choice selected={!room} onClick={() => setRoomName(null)}>
                Floor plan
              </Choice>
              {roomImages.map(({ name }) => (
                <Choice
                  key={name}
                  selected={room?.image === name}
                  onClick={() => setRoomName(layout.rooms.find((room) => room.image === name)?.name ?? null)}
                >
                  {name}
                </Choice>
              ))}
            </ButtonBar>
          </div>
        </div>
      </div>

      <UnitPanel
        unit={unit}
        open={panelOpen}
        onHide={() => setPanelOpen(false)}
        hasFloorBelow={hasFloorBelow}
        hasFloorAbove={hasFloorAbove}
      />
    </main>
  );
}
