import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MathUtils, type Texture } from "three";
import type { Room } from "@/lib/planLayouts";
import { roomPanorama, type Time } from "@/lib/roomPhotos";
import { directionTo, firstLook, shortestTurn } from "./direction";
import { downloadPicture, loadPicture, removePicture } from "./loadPicture";
import Panorama from "./Panorama";
import { useLookAround } from "./useLookAround";

// You glide at least this long before the next room fades in, in milliseconds.
const HEAD_START = 380;
// On the way out, you turn at most this far towards the next room.
const MOST_TURN = MathUtils.degToRad(50);

export type RoomPicturesProps = {
  rooms: Room[];
  bedrooms: number;
  // The room to stand in, or undefined for the floor plan.
  room?: Room;
  time: Time;
  // One more every time the visitor asks for the first view again.
  resets: number;
  onTurn: (turn: number) => void;
  // Called with true when there is a picture, and with false when it is removed.
  onReady: (ready: boolean) => void;
  onFail: () => void;
};

type Picture = {
  id: number;
  room: Room;
  texture: Texture;
  // The direction in the middle of the picture.
  turn: number;
  // How far the camera must turn at once to look the right way in a new room.
  jump: number;
};

// Some visitors ask their computer for less movement. They only see a fade.
function wantsCalm() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Shows the realistic picture of a room, and fades straight into the next one.
export default function RoomPictures(props: RoomPicturesProps) {
  const { rooms, bedrooms, room, time, resets, onTurn, onReady, onFail } = props;
  // The last one is on top. There is more than one only while it fades in.
  const [pictures, setPictures] = useState<Picture[]>([]);
  const standsIn = useRef<Room | undefined>(undefined);
  const lastId = useRef(0);
  const look = useLookAround(onTurn);

  useEffect(() => {
    if (!room) {
      // Wait until the floor plan has faded in.
      const timer = setTimeout(() => {
        standsIn.current = undefined;
        setPictures([]);
        onReady(false);
      }, 700);
      return () => clearTimeout(timer);
    }

    const from = standsIn.current;
    const isNewRoom = from !== room;
    const glides = from !== undefined && isNewRoom && !wantsCalm();
    if (glides) {
      const middle = { x: room.x + room.width / 2, z: room.z + room.depth / 2 };
      const direction = directionTo(middle.x - from.view![0], middle.z - from.view![1]);
      const turn = shortestTurn(look.current(), direction);
      look.turnTo(look.current() + MathUtils.clamp(turn, -MOST_TURN, MOST_TURN));
    }

    let changedAgain = false;
    const headStart = new Promise((done) => setTimeout(done, glides ? HEAD_START : 0));
    Promise.all([loadPicture(roomPanorama(bedrooms, room.name, time)), headStart])
      .then(([texture]) => {
        if (changedAgain) return removePicture(texture);
        standsIn.current = room;
        const { turn } = firstLook(room);
        // The new picture is the right way round. So turn the camera at once, and
        // the old pictures with it, and nobody notices.
        const jump = isNewRoom ? shortestTurn(look.current(), turn) : 0;
        const id = ++lastId.current;
        setPictures((old) => [
          ...old.map((picture) => ({ ...picture, turn: picture.turn + jump })),
          { id, room, texture, turn, jump },
        ]);
        onReady(true);
      })
      .catch(() => {
        if (!changedAgain) onFail();
      });
    return () => {
      changedAgain = true;
    };
  }, [bedrooms, room, time, look, onReady, onFail]);

  const top = pictures.at(-1);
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

  // Download the other rooms ahead of time.
  useEffect(() => {
    const timer = setTimeout(() => {
      for (const { name, view } of rooms) {
        if (view) downloadPicture(roomPanorama(bedrooms, name, time)).catch(() => {});
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, [rooms, bedrooms, time]);

  // Remove the pictures that are no longer shown from the memory, and all of them
  // when the visitor leaves the page.
  const loaded = useRef(new Set<Texture>());
  useEffect(() => {
    const shown = new Set(pictures.map((picture) => picture.texture));
    for (const texture of loaded.current) if (!shown.has(texture)) removePicture(texture);
    loaded.current = shown;
  }, [pictures]);
  useEffect(
    () => () => {
      loaded.current.forEach(removePicture);
      loaded.current = new Set();
      onReady(false);
    },
    [onReady],
  );

  return pictures.map((picture, i) => (
    <Panorama
      key={picture.id}
      picture={picture.texture}
      turn={picture.turn}
      fadesIn={i > 0}
      arriving={picture.jump !== 0 && !wantsCalm()}
      leaving={room !== undefined && picture.room !== room && !wantsCalm()}
      order={i}
      onCovered={() => setPictures((now) => now.filter((other) => other.id >= picture.id))}
    />
  ));
}
