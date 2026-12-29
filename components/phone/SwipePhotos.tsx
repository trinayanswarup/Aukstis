import Image from "next/image";
import { useImperativeHandle, useRef, useState, type Ref } from "react";
import { roomImages } from "@/lib/images";
import { planLayouts } from "@/lib/planLayouts";
import { hasPhotos, roomPhoto, type Time } from "@/lib/roomPhotos";
import { ButtonBar, Choice } from "../Buttons";

// Lets the floor plan open a photo.
export type SwipePhotosHandle = { show: (roomName: string) => void };

type Props = { floor: number; bedrooms: number; ref: Ref<SwipePhotosHandle> };

// One photo of each room, next to each other. You swipe from one to the next, or tap
// the name of a room.
export default function SwipePhotos({ floor, bedrooms, ref }: Props) {
  const photosExist = hasPhotos(bedrooms);
  const names = photosExist
    ? planLayouts[bedrooms].rooms.filter((room) => room.view).map((room) => room.name)
    : roomImages.map((image) => image.name);

  const [current, setCurrent] = useState(0);
  const [time, setTime] = useState<Time>("day");
  const strip = useRef<HTMLDivElement>(null);
  const nameBar = useRef<HTMLDivElement>(null);

  function source(name: string, time: Time) {
    if (photosExist) return roomPhoto(bedrooms, name, time);
    return roomImages.find((image) => image.name === name)!.src;
  }

  function goTo(index: number) {
    const width = strip.current?.clientWidth ?? 0;
    strip.current?.scrollTo({ left: index * width, behavior: scrollBehavior() });
  }

  useImperativeHandle(ref, () => ({
    show(roomName) {
      goTo(names.indexOf(roomName));
      strip.current?.scrollIntoView({ block: "center", behavior: scrollBehavior() });
    },
  }));

  // Finds out which photo is in view, and keeps its name in view too.
  function onSwipe() {
    const { scrollLeft, clientWidth } = strip.current!;
    const index = Math.round(scrollLeft / clientWidth);
    if (index === current || !names[index]) return;
    setCurrent(index);
    const bar = nameBar.current!;
    const button = bar.children[index] as HTMLElement;
    const middle = button.offsetLeft + button.offsetWidth / 2 - bar.clientWidth / 2;
    bar.scrollTo({ left: middle, behavior: scrollBehavior() });
  }

  return (
    <section aria-label="Photos of the rooms">
      <div className="relative">
        <div
          ref={strip}
          role="group"
          aria-label="Swipe to see the next room"
          tabIndex={0}
          onScroll={onSwipe}
          className="flex aspect-[4/5] max-h-[75svh] w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain -outline-offset-4 [scrollbar-width:none]"
        >
          {names.map((name, i) => (
            <div key={name} className="relative w-full shrink-0 snap-center snap-always overflow-hidden bg-panel">
              <Image
                src={source(name, "day")}
                alt={`${name} on floor ${floor}`}
                fill
                sizes="140vw"
                loading={i === 0 ? "eager" : "lazy"}
                className="object-cover"
              />
              {photosExist && time === "night" && (
                <Image
                  src={source(name, "night")}
                  alt={`${name} on floor ${floor}, at night`}
                  fill
                  sizes="140vw"
                  className="object-cover"
                />
              )}
            </div>
          ))}
        </div>

        {photosExist && (
          <div className="absolute top-3 right-3">
            <ButtonBar>
              <Choice selected={time === "day"} onClick={() => setTime("day")}>
                Day
              </Choice>
              <Choice selected={time === "night"} onClick={() => setTime("night")}>
                Night
              </Choice>
            </ButtonBar>
          </div>
        )}
      </div>

      <div ref={nameBar} className="relative flex overflow-x-auto px-3 [scrollbar-width:none]">
        {names.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === current}
            onClick={() => goTo(i)}
            className="border-b-2 border-transparent px-3 py-3.5 whitespace-nowrap text-soft transition-colors duration-300 aria-pressed:border-amber aria-pressed:text-cloud"
          >
            {name}
          </button>
        ))}
      </div>
    </section>
  );
}

// Some visitors ask their phone for less movement.
function scrollBehavior() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
}
