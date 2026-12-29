import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import FloorView from "@/components/FloorView";
import PhoneFloor from "@/components/phone/PhoneFloor";
import ScreenSwitch from "@/components/ScreenSwitch";
import { floorShapes } from "@/lib/floorShapes";
import { getUnits } from "@/lib/getUnits";

type Props = PageProps<"/floors/[floor]">;

// Wait for the floor number before showing anything, so that a floor that
// doesn't exist gets a real "not found" answer.
export const instant = false;

export function generateStaticParams() {
  return Object.keys(floorShapes).map((floor) => ({ floor }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Floor ${(await params).floor}` };
}

export default async function FloorPage({ params }: Props) {
  const { floor } = await params;
  if (!Object.hasOwn(floorShapes, floor)) notFound();

  return (
    <Suspense fallback={<p className="p-8">Loading floor {floor}…</p>}>
      <Floor floor={Number(floor)} />
    </Suspense>
  );
}

async function Floor({ floor }: { floor: number }) {
  await connection(); // Load fresh units on every visit.
  const units = await getUnits();
  const unit = units.find((unit) => unit.floor === floor);
  if (!unit) notFound();

  const props = {
    unit,
    hasFloorBelow: units.some((other) => other.floor === floor - 1),
    hasFloorAbove: units.some((other) => other.floor === floor + 1),
  };
  return (
    <ScreenSwitch phone={<PhoneFloor {...props} />}>
      <FloorView {...props} />
    </ScreenSwitch>
  );
}
