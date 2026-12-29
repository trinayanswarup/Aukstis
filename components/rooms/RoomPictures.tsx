import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Texture } from "three";
import type { PlanLayout, Room } from "@/lib/planLayouts";
import { roomPanorama, type Time } from "@/lib/roomPhotos";
import { roomsInBetween } from "@/lib/walkPath";
import SpeedCheck from "../plan3d/SpeedCheck";
import City, { cityPhoto, loadCity } from "./City";
import { firstLook, shortestTurn } from "./direction";
import { houseShape } from "./houseShape";
import { downloadPicture, loadPicture, removePicture } from "./loadPicture";
import Panorama from "./Panorama";
import PictureHouse from "./PictureHouse";
import { createStops, type Stop } from "./stops";
import { useLookAround } from "./useLookAround";
import { startWalk, walkOn, type Walk } from "./walk";

export type RoomPicturesProps = {
  layout: PlanLayout;
  bedrooms: number;
  // The room to stand in, or undefined for the floor plan.
  room?: Room;
  time: Time;
  // One more every time the visitor asks for the first view again.
  resets: number;
  onTurn: (turn: number) => void;
  // Called with true when there is a picture, and with false when it is removed.
  onReady: (ready: boolean) => void;
  onWalk: (walking: boolean) => void;
  // Called when this computer can't keep up during a walk.
  onSlow: () => void;
  onFail: () => void;
};

type Picture = {
  id: number;
  room: Room;
  time: Time;
  texture: Texture;
  // The direction in the middle of the picture.
  turn: number;
  // How far the camera must turn at once to look the right way in a new room.
  jump: number;
};

// A walk to another room, with the pictures you see on the way.
type Trip = { to: Room; time: Time; stops: Stop[]; others: Stop[]; city: Texture };

// Some visitors ask their computer for less movement. They only see a fade.
function wantsCalm() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Shows the realistic picture of a room, and walks to the next one.
export default function RoomPictures(props: RoomPicturesProps) {
  const { layout, bedrooms, room, time, resets, onTurn, onReady, onWalk, onSlow, onFail } = props;
  // The last one is on top. There is more than one only while it fades in.
  const [pictures, setPictures] = useState<Picture[]>([]);
  const [trip, setTrip] = useState<Trip | null>(null);
  const walk = useRef<Walk | null>(null);
  const lastId = useRef(0);
  const look = useLookAround(onTurn);
  const top = pictures.at(-1);

  const shape = useMemo(() => houseShape(layout), [layout]);
  useEffect(() => () => shape.dispose(), [shape]);
  const gl = useThree((state) => state.gl);
  const allStops = useMemo(() => createStops(gl, shape), [gl, shape]);
  useEffect(() => () => allStops.remove(), [allStops]);

  // Back to the floor plan. Wait until it has faded in.
  useEffect(() => {
    if (room) return;
    const timer = setTimeout(() => {
      walk.current = null;
      look.hold(false);
      setTrip(null);
      setPictures([]);
      onReady(false);
    }, 700);
    return () => clearTimeout(timer);
  }, [room, look, onReady]);

  // Load what is needed for another room or time. A walk is always finished first.
  useEffect(() => {
    if (!room || trip || (top?.room === room && top.time === time)) return;
    const walks = top !== undefined && top.room !== room && !wantsCalm();
    const onTheWay = walks ? roomsInBetween(layout, top.room, room).filter((other) => other.view) : [];
    // At most one picture in between, to save memory.
    const needed = walks ? [...onTheWay.slice(1, -1).slice(0, 1), room] : [room];

    let changedAgain = false;
    const loading = needed.map(({ name }) => loadPicture(roomPanorama(bedrooms, name, time)));
    if (walks) loading.push(loadCity(time));
    Promise.all(loading)
      .then((textures) => {
        if (changedAgain) return textures.forEach(removePicture);
        // Now, while the view stands still, and not during the walk.
        textures.forEach((texture) => gl.initTexture(texture));
        if (walks) {
          walk.current = startWalk(layout, top.room, room);
          look.hold(true);
          const stops = [top.room, ...needed].map((other, i) =>
            allStops.stopIn(other, i === 0 ? top.texture : textures[i - 1]),
          );
          const others = layout.rooms
            .filter((other) => other.view && other !== top.room && !needed.includes(other))
            .flatMap((other) => allStops.smallStopIn(other, roomPanorama(bedrooms, other.name, time)));
          setTrip({ to: room, time, stops, others, city: textures[textures.length - 1] });
          return;
        }
        const { turn } = firstLook(room);
        // The new picture is the right way round. So turn the camera at once, and
        // the old pictures with it, and nobody notices.
        const jump = top?.room === room ? 0 : shortestTurn(look.current(), turn);
        const id = ++lastId.current;
        setPictures((old) => [
          ...old.map((picture) => ({ ...picture, turn: picture.turn + jump })),
          { id, room, time, texture: textures[0], turn, jump },
        ]);
        onReady(true);
      })
      .catch(() => {
        if (!changedAgain) onFail();
      });
    return () => {
      changedAgain = true;
    };
  }, [layout, bedrooms, room, time, trip, top, look, gl, allStops, onReady, onFail]);

  useFrame(({ camera, invalidate }, seconds) => {
    if (!trip || !walk.current) return;
    invalidate();
    // Walk faster when the visitor already chose the next room.
    const hurry = room === trip.to ? 1 : 1.8;
    if (!walkOn(camera, walk.current, Math.min(seconds, 0.1) * hurry)) return;

    walk.current = null;
    const { turn, tilt } = firstLook(trip.to);
    look.hold(false);
    look.turnTo(look.current() + shortestTurn(look.current(), turn), tilt);
    const { texture } = trip.stops[trip.stops.length - 1];
    setPictures([{ id: ++lastId.current, room: trip.to, time: trip.time, texture, turn, jump: 0 }]);
    setTrip(null);
  });

  const jumpedFor = useRef(0);
  useLayoutEffect(() => {
    if (!top || jumpedFor.current === top.id) return;
    jumpedFor.current = top.id;
    if (top.jump === 0) return;
    look.jumpBy(top.jump);
    const { turn, tilt } = firstLook(top.room);
    look.turnTo(look.current() + shortestTurn(look.current(), turn), tilt);
  }, [top, look]);

  // Back to the first view, but not when the room changes.
  const lastReset = useRef(resets);
  useEffect(() => {
    if (lastReset.current === resets) return;
    lastReset.current = resets;
    if (!room) return;
    const { turn, tilt } = firstLook(room);
    look.turnTo(look.current() + shortestTurn(look.current(), turn), tilt);
  }, [resets, room, look]);

  // Get the other rooms ready ahead of time, one after another.
  useEffect(() => {
    let stopped = false;
    const timer = setTimeout(async () => {
      downloadPicture(cityPhoto(time)).catch(() => {});
      const rooms = layout.rooms.filter((other) => other.view);
      for (const other of rooms) downloadPicture(roomPanorama(bedrooms, other.name, time)).catch(() => {});
      for (const other of rooms) {
        if (stopped) return;
        await allStops.loadSmall(other, roomPanorama(bedrooms, other.name, time)).catch(() => {});
      }
      if (stopped) return;
      const stops = rooms.flatMap((other) => allStops.smallStopIn(other, roomPanorama(bedrooms, other.name, time)));
      if (stops.length === rooms.length) await allStops.prepare(stops);
    }, 1200);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [layout, bedrooms, time, allStops]);

  const walking = trip !== null;
  useEffect(() => onWalk(walking), [walking, onWalk]);

  // Remove the pictures that are no longer shown from the memory, and all of them
  // when the visitor leaves the page.
  const loaded = useRef(new Set<Texture>());
  useEffect(() => {
    const shown = new Set([
      ...pictures.map((picture) => picture.texture),
      ...(trip ? [trip.city, ...trip.stops.map((stop) => stop.texture)] : []),
    ]);
    for (const texture of loaded.current) if (!shown.has(texture)) removePicture(texture);
    loaded.current = shown;
  }, [pictures, trip]);
  useEffect(
    () => () => {
      loaded.current.forEach(removePicture);
      loaded.current = new Set();
      onReady(false);
    },
    [onReady],
  );

  if (trip) {
    return (
      <>
        <City layout={layout} photo={trip.city} />
        <SpeedCheck onSlow={onSlow} />
        <PictureHouse shape={shape} stops={trip.stops} others={trip.others} />
      </>
    );
  }
  return pictures.map((picture, i) => (
    <Panorama
      key={picture.id}
      picture={picture.texture}
      turn={picture.turn}
      fadesIn={i > 0}
      order={i}
      onCovered={() => setPictures((now) => now.filter((other) => other.id >= picture.id))}
    />
  ));
}
