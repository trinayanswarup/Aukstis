"use client";

import Link from "next/link";
import { useRef } from "react";
import { formatPrice } from "@/lib/format";
import type { Unit } from "@/lib/types";
import BookingForm from "../BookingForm";
import FloorArrows from "../FloorArrows";
import FloorPlan from "../FloorPlan";
import Icon from "../Icon";
import PhotoCredit from "../PhotoCredit";
import Status from "../Status";
import UnitFacts from "../UnitFacts";
import SwipePhotos, { type SwipePhotosHandle } from "./SwipePhotos";

type Props = { unit: Unit; hasFloorBelow: boolean; hasFloorAbove: boolean };

// The page of one floor on phones: photos to swipe through, the details, the booking
// form and the floor plan. There is no 3D here, so it loads fast.
export default function PhoneFloor({ unit, hasFloorBelow, hasFloorAbove }: Props) {
  const { floor, bedrooms } = unit;
  const photos = useRef<SwipePhotosHandle>(null);

  return (
    <main className="mx-auto max-w-xl pb-8">
      <div className="flex h-14 items-center justify-between pr-3 pl-3">
        <Link href="/" className="flex h-full items-center gap-2 pr-4">
          <Icon name="left" />
          The building
        </Link>
        <FloorArrows floor={floor} hasFloorBelow={hasFloorBelow} hasFloorAbove={hasFloorAbove} />
      </div>

      <SwipePhotos ref={photos} floor={floor} bedrooms={bedrooms} />

      <div className="px-5">
        <div className="mt-6 flex items-end justify-between">
          <h1 className="font-display text-xl text-amber">
            Floor
            <span className="block text-8xl leading-[0.9] text-cloud">{floor}</span>
          </h1>
          <div className="flex flex-col items-end gap-1">
            <p className="font-display text-3xl">{formatPrice(unit.price_eur)}</p>
            <Status status={unit.status} />
          </div>
        </div>

        <div className="mt-6">
          <BookingForm unit={unit} />
        </div>

        <p className="mt-6 text-lg leading-relaxed text-pretty text-soft">{unit.description}</p>
        <UnitFacts unit={unit} />

        <h2 className="mt-8 font-display text-2xl">Floor plan</h2>
        <p className="mt-1 text-soft">Tap a room to see its photo.</p>
        <div className="relative mt-3 aspect-[1430/850]">
          <FloorPlan
            floor={floor}
            bedrooms={bedrooms}
            visible
            onOpenRoom={(name) => photos.current?.show(name)}
            className="inset-0"
          />
        </div>

        <p className="mt-8 mb-4 text-soft">
          On a computer you can walk through these rooms and look all around.
        </p>
        <PhotoCredit />
      </div>
    </main>
  );
}
